"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { database } from "@/lib/firebase"
import { ref, get, push, update } from "firebase/database"
import { MessageCircle, X, Send, Bot, ShoppingCart, ExternalLink, Sparkles, Package } from "lucide-react"
import Link from "next/link"

// Minimal product shape to pass to the LLM context
type LiteProduct = { id: string; name: string; price: number; category?: string; imageUrl?: string; images?: string[] }

// Local chat message type - Enhanced with product recommendations
type ChatMsg = { 
  role: "user" | "assistant"; 
  content: string;
  products?: Array<{ id: string; name: string; price: number; imageUrl?: string; reason?: string }>;
}

// Helper: persistent customer id
function getOrCreateCustomerId(): string {
  if (typeof window === "undefined") return "anon"
  const key = "ishi_customer_id"
  const existing = localStorage.getItem(key)
  if (existing) return existing
  // Prefer crypto UUID if available
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const anyWin: any = window as any
  const id = anyWin?.crypto?.randomUUID ? anyWin.crypto.randomUUID() : `cust_${Date.now()}`
  localStorage.setItem(key, id)
  return id
}

async function fetchProducts(): Promise<LiteProduct[]> {
  try {
    const snap = await get(ref(database, "products"))
    const val = snap.val() || {}
    const items: LiteProduct[] = Object.entries(val).map(([id, p]: [string, any]) => ({
      id,
      name: (p?.name || "").toString(),
      price: Number(p?.price || 0),
      category: (p?.category || "").toString(),
      imageUrl: (p?.imageUrl || "").toString(),
      images: Array.isArray(p?.images) ? p.images : [],
    }))
    // Limit to top 50 by createdAt desc if present
    const sorted = items
      .sort((a: any, b: any) => (b?.createdAt || 0) - (a?.createdAt || 0))
      .slice(0, 50)
    return sorted
  } catch (e) {
    console.error("Ishi: failed to fetch products", e)
    return []
  }
}

async function fetchTickets(): Promise<any[]> {
  try {
    const snap = await get(ref(database, "tickets"))
    const val = snap.val() || {}
    // Pre-flatten; filter by customer on client later
    return Object.entries(val).map(([id, t]: [string, any]) => ({ id, ...(t || {}) }))
  } catch (e) {
    console.error("Ishi: failed to fetch tickets", e)
    return []
  }
}

export default function IshiChatWidget() {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState("")
  const [messages, setMessages] = useState<ChatMsg[]>([])
  const [loading, setLoading] = useState(false)
  const [products, setProducts] = useState<LiteProduct[]>([])
  const [tickets, setTickets] = useState<any[]>([])
  const [customer, setCustomer] = useState<{ name?: string; email?: string; phone?: string }>({})
  const custIdRef = useRef<string>("")
  const listRef = useRef<HTMLDivElement>(null)
  const [awaitingContact, setAwaitingContact] = useState(false)
  const [pendingTicketSubject, setPendingTicketSubject] = useState<string | null>(null)
  const [contactDraft, setContactDraft] = useState<{ name: string; phone: string; email: string }>({ name: "", phone: "", email: "" })

  useEffect(() => {
    custIdRef.current = getOrCreateCustomerId()
    ;(async () => {
      const [p, t, custSnap, chatSnap] = await Promise.all([
        fetchProducts(),
        fetchTickets(),
        get(ref(database, `customers/${custIdRef.current}`)).catch(() => null as any),
        get(ref(database, `chats/${custIdRef.current}/messages`)).catch(() => null as any),
      ])
      setProducts(p)
      // Only keep tickets for this customer if customerId field present
      const myTickets = t.filter((tk) => !tk.customerId || tk.customerId === custIdRef.current)
      setTickets(myTickets)

      // Load existing customer profile if present
      const custVal = custSnap ? (custSnap as any).val() : null
      if (custVal && typeof custVal === "object") {
        setCustomer({
          name: (custVal.name || "").toString() || undefined,
          email: (custVal.email || "").toString() || undefined,
          phone: (custVal.phone || "").toString() || undefined,
        })
      }

      // Load chat history for continuity
      const chatVal = chatSnap ? (chatSnap as any).val() : null
      if (chatVal && typeof chatVal === "object") {
        const arr = Object.values(chatVal as Record<string, any>)
          .map((m: any) => ({
            role: m?.role === "assistant" ? "assistant" : "user",
            content: (m?.content || "").toString(),
            createdAt: Number(m?.createdAt || 0),
          }))
          .sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0))
        if (arr.length > 0) {
          setMessages(arr.map(({ role, content }) => ({ role: role as "user" | "assistant", content })))
        } else {
          setMessages([
            { role: "assistant", content: "Namaste! Main Ishi hoon – Shri Karni Home Solutions ki sales & support assistant. Aap products, prices, availability, shipping aur support ke baare mein poochh sakte hain." },
          ])
        }
      } else {
        setMessages([
          { role: "assistant", content: "Namaste! Main Ishi hoon – Shri Karni Home Solutions ki sales & support assistant. Aap products, prices, availability, shipping aur support ke baare mein poochh sakte hain." },
        ])
      }
    })()
  }, [])

  useEffect(() => {
    // Auto-scroll to bottom on new message
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight
  }, [messages, open])

  const visibleTickets = useMemo(() => tickets.slice().sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).slice(0, 5), [tickets])

  async function handleLLM(message: string, historyOverride?: ChatMsg[]) {
    setLoading(true)
    try {
      const res = await fetch("/api/ishi-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message,
          history: historyOverride ?? messages,
          context: {
            products,
            customer: { id: custIdRef.current, ...customer },
            tickets: visibleTickets.map((t) => ({ id: t.id, status: t.status, subject: t.subject })),
          },
        }),
      })
      if (!res.ok) {
        throw new Error(`Ishi API error: ${res.status}`)
      }
      const data = await res.json()

      // Append assistant reply with products if available
      if (data?.reply) {
        let replyText = String(data.reply).trim()
        // Soft-guard to avoid repeated greeting when conversation already ongoing
        const recentAssistantExists = messages.slice(-4).some((m) => m.role === "assistant")
        if (recentAssistantExists) {
          replyText = replyText.replace(/^namaste!?[,\.\s-]*/i, "").trim()
        }
        
        // Parse recommended products if present
        let recommendedProducts: Array<{ id: string; name: string; price: number; imageUrl?: string; reason?: string }> = []
        if (data.recommendedProducts && Array.isArray(data.recommendedProducts) && data.recommendedProducts.length > 0) {
          recommendedProducts = data.recommendedProducts.slice(0, 3).map((rp: any) => {
            // Find full product details from local products array
            const fullProduct = products.find(p => p.id === rp.id || p.name.toLowerCase().includes(rp.name?.toLowerCase() || ''))
            return {
              id: rp.id || fullProduct?.id || '',
              name: rp.name || fullProduct?.name || 'Unknown Product',
              price: rp.price || fullProduct?.price || 0,
              imageUrl: fullProduct?.imageUrl || (Array.isArray(fullProduct?.images) && fullProduct.images.length > 0 ? fullProduct.images[0] : undefined),
              reason: rp.reason || undefined,
            }
          }).filter((p: any) => p.id) // Only include products with valid IDs
        }
        
        setMessages((m) => [...m, { 
          role: "assistant" as const, 
          content: replyText,
          products: recommendedProducts.length > 0 ? recommendedProducts : undefined,
        }])

        // Persist assistant message and update chat meta
        try {
          const now = Date.now()
          await push(ref(database, `chats/${custIdRef.current}/messages`), {
            role: "assistant",
            content: replyText,
            products: recommendedProducts.length > 0 ? recommendedProducts : null,
            createdAt: now,
          })
          await update(ref(database, `chats/${custIdRef.current}/meta`), {
            customerId: custIdRef.current,
            name: customer?.name || null,
            email: customer?.email || null,
            phone: customer?.phone || null,
            lastMessageAt: now,
            lastMessageRole: "assistant",
            lastMessageText: replyText.slice(0, 1000),
          })
        } catch (e) {
          console.error("Ishi: failed to persist assistant message", e)
        }
      }

      // Persist any customer updates
      if (data?.customerUpdate && (data.customerUpdate.name || data.customerUpdate.email || data.customerUpdate.phone)) {
        const upd: any = {}
        if (data.customerUpdate.name) upd.name = data.customerUpdate.name
        if (data.customerUpdate.email) upd.email = data.customerUpdate.email
        if (data.customerUpdate.phone) upd.phone = data.customerUpdate.phone
        if (Object.keys(upd).length) {
          await update(ref(database, `customers/${custIdRef.current}`), upd)
          setCustomer((c) => ({ ...c, ...upd }))
          // Mirror updates to chat meta
          await update(ref(database, `chats/${custIdRef.current}/meta`), {
            ...(upd.name ? { name: upd.name } : {}),
            ...(upd.email ? { email: upd.email } : {}),
            ...(upd.phone ? { phone: upd.phone } : {}),
          })
        }
      }

      // Handle ticket actions
      if (data?.action === "create_ticket") {
        const subject: string = data.ticketSubject || message.slice(0, 80)
        // Enforce contact details before creating a complaint ticket
        const needName = !customer?.name || !String(customer.name).trim()
        const needPhone = !customer?.phone || !String(customer.phone).trim()
        if (needName || needPhone) {
          setAwaitingContact(true)
          setPendingTicketSubject(subject)
          setMessages((m) => [
            ...m,
            { role: "assistant" as const, content: "Complaint register karne ke liye kripya apna naam aur phone number dein (email optional)." },
          ])
          return
        }
        const newRef = await push(ref(database, "tickets"), {
          subject,
          status: "open",
          customerId: custIdRef.current,
          createdAt: Date.now(),
          customerName: customer?.name || null,
          customerPhone: customer?.phone || null,
          customerEmail: customer?.email || null,
        })
        setTickets((t) => [
          {
            id: newRef.key!,
            subject,
            status: "open",
            customerId: custIdRef.current,
            createdAt: Date.now(),
            customerName: customer?.name || null,
            customerPhone: customer?.phone || null,
            customerEmail: customer?.email || null,
          },
          ...t,
        ])
        setMessages((m) => [
          ...m,
          { role: "assistant", content: `Ticket ban gaya hai. Ticket ID: ${newRef.key}. Hum jald hi aapko update denge.` },
        ])
      } else if (data?.action === "close_ticket") {
        let toCloseId: string | undefined = data.ticketId
        if (!toCloseId) {
          // default: the latest open ticket for this customer
          const openTk = tickets.find((t) => t.status !== "closed" && (!t.customerId || t.customerId === custIdRef.current))
          toCloseId = openTk?.id
        }
        if (toCloseId) {
          await update(ref(database, `tickets/${toCloseId}`), { status: "closed", closedAt: Date.now() })
          setTickets((t) => t.map((x) => (x.id === toCloseId ? { ...x, status: "closed", closedAt: Date.now() } : x)))
          setMessages((m) => [
            ...m,
            { role: "assistant", content: `Ticket ${toCloseId} close kar diya gaya hai. Dhanyavaad!` },
          ])
        } else {
          setMessages((m) => [
            ...m,
            { role: "assistant", content: `Koi open ticket nahi mila close karne ke liye. Aap ticket ID batayenge?` },
          ])
        }
      }
    } catch (e) {
      console.error("Ishi chat error", e)
      setMessages((m) => [
        ...m,
        { role: "assistant", content: "Maaf kijiye, abhi kuch samaasya aa gayi. Kripya dobara prayas karein." },
      ])
    } finally {
      setLoading(false)
    }
  }

  async function onSend() {
    const text = input.trim()
    if (!text) return
    const nextMsgs: ChatMsg[] = [...messages, { role: "user" as const, content: text }]
    setMessages(nextMsgs)
    setInput("")
    // Persist user message immediately for history continuity
    try {
      const now = Date.now()
      await push(ref(database, `chats/${custIdRef.current}/messages`), {
        role: "user",
        content: text,
        createdAt: now,
      })
      await update(ref(database, `chats/${custIdRef.current}/meta`), {
        customerId: custIdRef.current,
        name: customer?.name || null,
        email: customer?.email || null,
        phone: customer?.phone || null,
        lastMessageAt: now,
        lastMessageRole: "user",
        lastMessageText: text.slice(0, 1000),
      })
    } catch (e) {
      console.error("Ishi: failed to persist user message", e)
    }
    await handleLLM(text, nextMsgs)
  }

  async function submitContactAndCreateTicket() {
    try {
      const name = contactDraft.name.trim()
      const phone = contactDraft.phone.trim()
      const email = contactDraft.email.trim()
      if (!name || !phone) {
        setMessages((m) => [
          ...m,
          { role: "assistant" as const, content: "Naam aur phone jaroori hain. Kripya dono provide karein." },
        ])
        return
      }
      setLoading(true)
      // Persist customer details
      await update(ref(database, `customers/${custIdRef.current}`), { name, phone, email: email || null })
      setCustomer((c) => ({ ...c, name, phone, ...(email ? { email } : {}) }))
      await update(ref(database, `chats/${custIdRef.current}/meta`), {
        customerId: custIdRef.current,
        name,
        phone,
        email: email || null,
      })

      // Create the pending ticket if any
      const subject = pendingTicketSubject || "Customer Complaint"
      const newRef = await push(ref(database, "tickets"), {
        subject,
        status: "open",
        customerId: custIdRef.current,
        createdAt: Date.now(),
        customerName: name,
        customerPhone: phone,
        customerEmail: email || null,
      })
      setTickets((t) => [
        { id: newRef.key!, subject, status: "open", customerId: custIdRef.current, createdAt: Date.now(), customerName: name, customerPhone: phone, customerEmail: email || null },
        ...t,
      ])
      setMessages((m) => [
        ...m,
        { role: "assistant" as const, content: `Dhanyavaad! Aapka complaint register ho gaya. Ticket ID: ${newRef.key}. Hum jald hi aapko update denge.` },
      ])
    } catch (e) {
      console.error("Ishi: contact submit failed", e)
      setMessages((m) => [
        ...m,
        { role: "assistant" as const, content: "Maaf kijiye, contact details save karte samay samasya hui. Kripya dobara koshish karein." },
      ])
    } finally {
      setAwaitingContact(false)
      setPendingTicketSubject(null)
      setContactDraft({ name: "", phone: "", email: "" })
      setLoading(false)
    }
  }

  function cancelAwaitingContact() {
    setAwaitingContact(false)
    setPendingTicketSubject(null)
  }

  return (
    <>
      {/* Floating button - Enhanced */}
      {!open && (
        <button
          aria-label="Open Ishi chat"
          onClick={() => setOpen(true)}
          className="group fixed bottom-4 right-4 z-50 h-14 w-14 rounded-full bg-gradient-to-br from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white shadow-2xl hover:shadow-[0_20px_40px_rgba(251,146,60,0.4)] flex items-center justify-center transition-all duration-500 hover:scale-110 border-2 border-orange-400/50 hover:border-orange-300 overflow-hidden"
        >
          {/* Animated Background Pulse */}
          <div className="absolute inset-0 bg-orange-400 rounded-full animate-ping opacity-20"></div>
          <div className="absolute inset-0 bg-gradient-to-br from-orange-300/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          
          {/* Icon with Animation */}
          <MessageCircle className="h-7 w-7 relative z-10 group-hover:rotate-12 transition-transform duration-500" />
          
          {/* Sparkle Effect */}
          <div className="absolute top-1 right-1 w-2 h-2 bg-white rounded-full opacity-0 group-hover:opacity-100 group-hover:animate-ping"></div>
          
          {/* Online Status Indicator */}
          <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white shadow-md animate-pulse"></div>
        </button>
      )}

      {/* Chat panel - Enhanced Premium Design */}
      {open && (
        <div className="fixed bottom-4 right-4 z-50 w-[380px] max-w-[calc(100vw-2rem)] max-h-[85vh] bg-white border-2 border-orange-200 shadow-[0_25px_60px_rgba(0,0,0,0.3)] rounded-2xl flex flex-col overflow-hidden">
          {/* Enhanced Header with Glassmorphism */}
          <div className="relative flex items-center justify-between px-4 py-3 bg-gradient-to-br from-orange-500 via-orange-600 to-orange-700 text-white overflow-hidden">
            {/* Animated Background Pattern */}
            <div className="absolute inset-0 opacity-20">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white rounded-full blur-3xl animate-pulse"></div>
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-orange-300 rounded-full blur-2xl animate-pulse" style={{ animationDelay: '1s' }}></div>
            </div>
            
            <div className="relative z-10 flex items-center gap-3">
              {/* Animated Bot Icon */}
              <div className="relative w-10 h-10 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                <Bot className="h-5 w-5 text-white" />
                <div className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-green-400 rounded-full border-2 border-orange-600 animate-pulse"></div>
              </div>
              <div>
                <div className="text-base font-bold flex items-center gap-2">
                  Ishi
                  <Sparkles className="h-3.5 w-3.5 text-yellow-300 animate-pulse" />
                </div>
                <div className="text-xs opacity-95 font-medium">AI Sales & Support Assistant</div>
              </div>
            </div>
            <button 
              onClick={() => setOpen(false)} 
              aria-label="Close" 
              className="relative z-10 p-2 hover:bg-white/20 rounded-lg transition-all duration-300 hover:scale-110 hover:rotate-90"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Enhanced Tickets summary */}
          {visibleTickets.length > 0 && (
            <div className="px-4 py-3 border-b-2 border-orange-100 bg-gradient-to-r from-orange-50 via-orange-50/50 to-orange-50">
              <div className="flex items-center gap-2 text-sm font-semibold text-orange-800 mb-2">
                <Package className="h-4 w-4" />
                <span>Your Recent Tickets</span>
              </div>
              <ul className="space-y-1.5">
                {visibleTickets.map((t) => (
                  <li key={t.id} className="text-xs text-gray-700 bg-white px-3 py-2 rounded-lg shadow-sm border border-orange-100 flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <span className="font-semibold text-orange-600">#{t.id.slice(-6)}</span>
                      <span className="mx-1.5 text-gray-400">•</span>
                      <span className="truncate">{t.subject || "(no subject)"}</span>
                    </div>
                    <span className={`ml-2 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                      t.status === 'open' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                    }`}>
                      {t.status}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Enhanced Messages Section with Product Cards */}
          <div ref={listRef} className="flex-1 overflow-y-auto px-3 py-3 space-y-3 bg-gradient-to-br from-gray-50 via-white to-gray-50">
            {messages.map((m, idx) => (
              <div key={idx} className="group/msg">
                <div className={`flex ${m.role === "assistant" ? "justify-start" : "justify-end"}`}>
                  <div
                    className={`max-w-[85%] px-4 py-2.5 rounded-2xl text-sm shadow-md transition-all duration-300 group-hover/msg:shadow-lg ${
                      m.role === "assistant" 
                        ? "bg-white text-gray-900 border border-gray-200 rounded-tl-sm" 
                        : "bg-gradient-to-br from-orange-500 to-orange-600 text-white rounded-tr-sm"
                    }`}
                  >
                    {/* Message Content */}
                    <div className="leading-relaxed">{m.content}</div>
                    
                    {/* Product Recommendations - Enhanced Table Format */}
                    {m.products && m.products.length > 0 && (
                      <div className="mt-4 space-y-3">
                        {/* Product Table Header */}
                        <div className="flex items-center justify-between bg-gradient-to-r from-orange-500 to-orange-600 text-white px-3 py-2 rounded-lg shadow-md">
                          <div className="flex items-center gap-2">
                            <Package className="h-4 w-4" />
                            <span className="text-sm font-bold">Recommended Products ({m.products.length})</span>
                          </div>
                          <ShoppingCart className="h-4 w-4" />
                        </div>
                        
                        {/* Products Table */}
                        <div className="bg-white border-2 border-orange-200 rounded-xl overflow-hidden shadow-lg">
                          <table className="w-full text-sm">
                            <thead>
                              <tr className="bg-gradient-to-r from-orange-50 to-orange-100 border-b-2 border-orange-200">
                                <th className="text-left px-3 py-2 font-bold text-orange-800 text-xs">Image</th>
                                <th className="text-left px-3 py-2 font-bold text-orange-800 text-xs">Product Name</th>
                                <th className="text-right px-3 py-2 font-bold text-orange-800 text-xs">Price</th>
                              </tr>
                            </thead>
                            <tbody>
                              {m.products.map((prod, pidx) => (
                                <tr 
                                  key={pidx}
                                  className="border-b border-gray-200 last:border-b-0 hover:bg-orange-50 transition-colors duration-200 group/row"
                                >
                                  {/* Product Image */}
                                  <td className="px-3 py-2">
                                    <div className="w-12 h-12 bg-white rounded-lg border-2 border-gray-200 overflow-hidden flex-shrink-0 group-hover/row:border-orange-400 transition-colors duration-300">
                                      {prod.imageUrl ? (
                                        <img 
                                          src={prod.imageUrl} 
                                          alt={prod.name}
                                          className="w-full h-full object-contain p-0.5"
                                        />
                                      ) : (
                                        <div className="w-full h-full flex items-center justify-center bg-gray-100">
                                          <Package className="h-5 w-5 text-gray-400" />
                                        </div>
                                      )}
                                    </div>
                                  </td>
                                  
                                  {/* Product Name */}
                                  <td className="px-3 py-2">
                                    <Link 
                                      href={`/products/${prod.id}`}
                                      className="block group/link"
                                    >
                                      <div className="font-semibold text-gray-900 text-xs leading-tight line-clamp-2 group-hover/link:text-orange-600 transition-colors duration-300">
                                        {prod.name}
                                      </div>
                                      {/* Recommendation Reason */}
                                      {prod.reason && (
                                        <div className="mt-1 text-xs text-gray-600 bg-orange-100 px-2 py-0.5 rounded-md inline-block">
                                          💡 {prod.reason}
                                        </div>
                                      )}
                                    </Link>
                                  </td>
                                  
                                  {/* Product Price with Action */}
                                  <td className="px-3 py-2 text-right">
                                    <div className="flex flex-col items-end gap-1">
                                      <div className="text-base font-bold bg-gradient-to-r from-orange-600 to-orange-700 bg-clip-text text-transparent">
                                        ₹{prod.price.toLocaleString('en-IN')}
                                      </div>
                                      <Link 
                                        href={`/products/${prod.id}`}
                                        className="inline-flex items-center gap-1 text-xs text-orange-600 hover:text-orange-700 font-medium opacity-0 group-hover/row:opacity-100 transition-all duration-300"
                                      >
                                        <span>View</span>
                                        <ExternalLink className="h-3 w-3" />
                                      </Link>
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                        
                        {/* Action Footer */}
                        <div className="flex items-center justify-between bg-gradient-to-r from-gray-50 to-orange-50 px-3 py-2 rounded-lg border border-orange-200">
                          <div className="text-xs text-gray-600 italic flex items-center gap-1.5">
                            <ShoppingCart className="h-3 w-3 text-orange-600" />
                            <span>Click on any product to view details</span>
                          </div>
                          <div className="text-xs font-semibold text-orange-600">
                            {m.products.length} {m.products.length === 1 ? 'Option' : 'Options'}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-2 text-sm text-gray-500 animate-pulse">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                  <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                  <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                </div>
                <span className="font-medium">Ishi is thinking...</span>
              </div>
            )}
          </div>

          {/* Enhanced Input Section */}
          <div className="p-3 border-t-2 border-gray-200 bg-gradient-to-br from-gray-50 to-white">
            {awaitingContact && (
              <div className="mb-3 p-3 border-2 border-orange-300 rounded-xl bg-gradient-to-br from-orange-50 to-orange-100/50 shadow-md">
                <div className="flex items-center gap-2 text-sm font-bold text-orange-800 mb-3">
                  <Sparkles className="h-4 w-4" />
                  <span>Complaint Registration - Contact Details Required</span>
                </div>
                <div className="flex flex-col gap-2.5">
                  <input
                    value={contactDraft.name}
                    onChange={(e) => setContactDraft((d) => ({ ...d, name: e.target.value }))}
                    placeholder="Your Name (required) *"
                    className="text-sm border-2 border-orange-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-300 bg-white"
                  />
                  <input
                    value={contactDraft.phone}
                    onChange={(e) => setContactDraft((d) => ({ ...d, phone: e.target.value }))}
                    placeholder="Phone Number (required) *"
                    className="text-sm border-2 border-orange-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-300 bg-white"
                  />
                  <input
                    value={contactDraft.email}
                    onChange={(e) => setContactDraft((d) => ({ ...d, email: e.target.value }))}
                    placeholder="Email (optional)"
                    className="text-sm border-2 border-orange-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-300 bg-white"
                  />
                  <div className="flex items-center gap-2 mt-1">
                    <button
                      onClick={submitContactAndCreateTicket}
                      disabled={loading}
                      className="flex-1 h-10 px-4 inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold hover:from-orange-600 hover:to-orange-700 disabled:opacity-60 shadow-md hover:shadow-lg transition-all duration-300 hover:scale-[1.02]"
                    >
                      <Package className="h-4 w-4" />
                      <span>Save & Create Ticket</span>
                    </button>
                    <button
                      onClick={cancelAwaitingContact}
                      className="h-10 px-4 inline-flex items-center justify-center rounded-lg border-2 border-gray-300 text-gray-700 font-medium hover:bg-gray-100 transition-all duration-300"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (awaitingContact) return
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault()
                      onSend()
                    }
                  }}
                  disabled={loading || awaitingContact}
                  placeholder="Ask about products, prices, support..."
                  className="w-full text-sm border-2 border-gray-200 rounded-xl px-4 py-2.5 pr-10 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent disabled:bg-gray-100 disabled:text-gray-400 transition-all duration-300 shadow-sm hover:shadow-md"
                />
                {/* Character counter for long messages */}
                {input.length > 100 && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400">
                    {input.length}
                  </div>
                )}
              </div>
              <button
                onClick={onSend}
                disabled={loading || awaitingContact || !input.trim()}
                className="group h-10 w-10 inline-flex items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 text-white hover:from-orange-600 hover:to-orange-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg transition-all duration-300 hover:scale-110 disabled:hover:scale-100"
                aria-label="Send"
              >
                <Send className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
              </button>
            </div>
            <div className="mt-2 text-[10px] text-gray-500 flex items-center justify-between">
              <span>Ishi only discusses this website. Don’t share sensitive info.</span>
              <div className="flex items-center gap-1 text-green-600">
                <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
                <span className="font-medium">Online</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

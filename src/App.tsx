import { useEffect, useState } from 'react'

type Screen = 'workspace' | 'investigate' | 'split' | 'clear' | 'p1detail'

const problems = [
  { id: 'billing', priority: 'P1', title: 'Restaurant billing offline · 41 orders', detail: 'Spice Route Kitchen, Baner · 6 perishable · 2 VIP', owner: 'You', time: 'now' },
  { id: 'icecream', priority: 'P1', title: 'VIP ice cream order #8821', detail: 'Melting · 17 min late', owner: 'Unclaimed', time: 'failing' },
  { id: 'catering', priority: 'P1', title: 'Corporate catering, ₹15,000', detail: 'Not late yet · prep running 18 min over', owner: 'Unclaimed', time: '12 min' },
  { id: 'gps', priority: 'P2', title: 'Rider GPS stopped updating · Kiran', detail: 'Last location 7 min ago · order still shows on time', owner: 'Priya', time: '9 min' },
  { id: 'amit', priority: 'P2', title: 'Two orders on one rider · Amit', detail: 'Second restaurant 14 min behind · keep or split?', owner: 'Unclaimed', time: '11 min' },
  { id: 'softdrink', priority: 'P2', title: 'Soft drink order #8790', detail: '48 min late · ₹60 credit drafted', owner: 'Waiting for you', time: 'failed' },
]

const compactProblems = [
  { id: 'billing', priority: 'P1', title: 'Restaurant billing offline · 41 orders', time: 'now' },
  { id: 'icecream', priority: 'P1', title: 'VIP ice cream #8821', time: 'failing' },
  { id: 'catering', priority: 'P1', title: 'Corporate catering, ₹15,000', time: '12 min' },
  { id: 'waiting', priority: 'P2', title: '#8857 marked ready, rider waiting', time: '9 min' },
  { id: 'gps', priority: 'P2', title: 'Rider GPS stopped · Kiran', time: '9 min' },
  { id: 'amit', priority: 'P2', title: 'Two orders on one rider · Amit', time: '11 min' },
]

function Logo({ onClear }: { onClear?: () => void }) {
  return <button className="logo" onClick={onClear} aria-label={onClear ? 'Show all clear state' : undefined}>xyz. control</button>
}

function Header({ screen, setScreen }: { screen: Screen; setScreen: (screen: Screen) => void }) {
  const [scope, setScope] = useState<'zones' | 'city'>('zones')
  if (screen === 'split' || screen === 'p1detail') {
    return (
      <header className="header split-header">
        <Logo />
        <button className="back-link" onClick={() => setScreen('workspace')}>{screen === 'p1detail' ? '← Problems' : '← Back to problems'}</button>
        {screen === 'p1detail' && <div className="zone-label">Zones 3, 4, 7 · 6–11 pm</div>}
      </header>
    )
  }
  return (
    <header className="header">
      <Logo onClear={() => setScreen('clear')} />
      <nav className="scope-toggle" aria-label="Problem scope">
        <button className={scope === 'zones' ? 'active' : ''} onClick={() => setScope('zones')}>My zones</button>
        <button className={scope === 'city' ? 'active' : ''} onClick={() => setScope('city')}>City</button>
      </nav>
      {screen === 'workspace' && (
        <div className="search">
          <span className="search-icon">⌕</span>
          <span>Search, or type a command</span>
          <span className="shortcut">⌘K</span>
        </div>
      )}
      <div className="zone-label">Zones 3, 4, 7 · 6–11 pm</div>
      {screen === 'workspace' && <div className="avatar">AT</div>}
    </header>
  )
}

function Priority({ value }: { value: string }) {
  return <span className={`priority ${value.toLowerCase()}`}><i />{value}</span>
}

function Workspace({ setScreen, resolved }: { setScreen: (screen: Screen) => void; resolved: boolean }) {
  const [selected, setSelected] = useState('billing')
  const [view, setView] = useState<'list' | 'timeline'>('list')
  const [confirming, setConfirming] = useState(false)
  const [reason, setReason] = useState('')
  const [paused, setPaused] = useState(false)

  const chooseProblem = (id: string) => {
    setSelected(id)
    if (id === 'billing') setScreen('p1detail')
    else if (id === 'amit') setScreen('split')
    else if (id === 'gps' || id === 'softdrink') setScreen('investigate')
  }

  return (
    <div className="workspace">
      <main className="problem-pane">
        <div className="eyebrow">Tuesday · dinner peak · 1,312 live orders</div>
        <div className="problem-heading">
          <button onClick={() => setScreen('clear')} aria-label="Show all clear state"><h1>{resolved ? '5' : '6'} problems need you</h1></button>
          <div className="counts"><b className="red">3</b> P1 <b className="amber">8</b> P2 <b>14</b> P3</div>
          <div className="segmented">
            <button className={view === 'list' ? 'active' : ''} onClick={() => setView('list')}>List</button>
            <button className={view === 'timeline' ? 'active' : ''} onClick={() => setView('timeline')}>Now · Next · Watch</button>
          </div>
        </div>
        <div className="sort-line">
          <span>Sorted by time left before the order fails</span>
          <button>3 new – show</button>
        </div>
        <div className="problem-list">
          {problems.filter((problem) => !(resolved && problem.id === 'billing')).map((problem) => (
            <button
              key={problem.id}
              className={`problem-row ${selected === problem.id ? 'selected' : ''}`}
              onClick={() => chooseProblem(problem.id)}
            >
              <Priority value={problem.priority} />
              <span className="problem-copy"><b>{problem.title}</b><small>{problem.detail}</small></span>
              <span className="owner">{problem.owner}</span>
              <strong className={problem.priority === 'P1' ? 'urgent' : ''}>{problem.time}</strong>
            </button>
          ))}
        </div>
        <p className="hidden-orders">1,306 orders on track are hidden. <u>See all orders</u></p>
      </main>

      <aside className="detail-pane">
        <div className="detail-meta"><span><b>P1</b> · Zone 4 · started 7:52 pm</span><span>You're on it</span></div>
        <h2>Spice Route Kitchen's billing system is offline</h2>
        <p className="detail-intro">41 orders are stuck. No new orders accepted for 6 minutes and the restaurant phone isn't answering. Grouped automatically: same restaurant, same start time.</p>
        <div className="stats">
          <div><b>41</b><span>orders</span></div>
          <div><b>6</b><span>perishable</span></div>
          <div><b>2</b><span>VIP</span></div>
          <div><b>₹23.4k</b><span>at stake</span></div>
        </div>
        <section className="suggested-card">
          <p>Suggested fix · needs your approval and a reason</p>
          <ol>
            <li>Pause the restaurant for 30 minutes</li>
            <li>Tell all 41 customers and offer cancel or wait</li>
            <li>Release the 9 waiting riders</li>
          </ol>
          <p>Same problem on 12 Nov was fixed this way in 24 min.</p>
          <div className="action-line">
            <button className="primary" onClick={() => setConfirming(true)}>Pause and notify 41 customers</button>
            <button className="link-button">Edit steps</button>
          </div>
          {confirming && (
            <div className="confirm-box">
              <label htmlFor="reason">Reason</label>
              <input id="reason" autoFocus value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Billing system offline" />
              <div>
                <button className="secondary" onClick={() => setConfirming(false)}>Cancel</button>
                <button className="primary small" onClick={() => { setPaused(true); setConfirming(false) }}>Confirm pause</button>
              </div>
            </div>
          )}
        </section>
        <div className="progress">
          <p>In progress</p>
          {paused && <div><span>Pause restaurant and notify 41 customers</span><b className="amber">Sent</b></div>}
          <div><span>Called restaurant manager</span><b className="amber">No answer · 2:10</b></div>
          <div><span>Delay message to 12 customers</span><b className="green">Delivered</b></div>
          <div><span>Ask 9 riders to wait or leave</span><b>Needs approval</b></div>
          <p className="fallback">No answer in 2 min. <u>Call the owner instead</u></p>
        </div>
      </aside>
    </div>
  )
}

function CompactList({ selected, onSelect, setScreen }: { selected: string; onSelect: (id: string) => void; setScreen: (screen: Screen) => void }) {
  return (
    <aside className="compact-pane">
      <p>6 problems · your place is kept</p>
      <div>
        {compactProblems.map((problem) => (
          <button
            key={problem.id}
            className={selected === problem.id ? 'selected' : ''}
            onClick={() => problem.id === 'amit' ? setScreen('split') : onSelect(problem.id)}
          >
            <Priority value={problem.priority} />
            <b>{problem.title}</b>
            <span>{problem.time}</span>
          </button>
        ))}
      </div>
    </aside>
  )
}

function Investigate({ setScreen }: { setScreen: (screen: Screen) => void }) {
  const [selected, setSelected] = useState('waiting')
  const [sent, setSent] = useState(false)
  const select = (id: string) => { setSelected(id); setSent(false) }
  return (
    <div className="investigate-layout">
      <CompactList selected={selected} onSelect={select} setScreen={setScreen} />
      <main className="investigate">
        <div className="investigate-title">
          <div>
            <p><b>P2</b>, raised from P3 at 7:50 · Order #8857</p>
            <h1>Marked ready, but the rider is still waiting</h1>
            <span>Biryani House, Aundh → Baner · ₹640 · regular customer, 38 orders</span>
          </div>
          <div className="deadline"><b>9 min</b><span>until it's late</span></div>
        </div>
        <div className="trust-warning"><b>The sources disagree, so “on time” can’t be trusted.</b> The restaurant tapped “Food ready” 9 minutes ago, but the rider hasn’t picked up. Ready taps only count as accurate if pickup follows within 3 minutes. Most likely the food isn’t ready yet.</div>
        <p className="section-label">What each source says</p>
        <div className="source-table">
          <div><span>Restaurant app</span><b>“Food ready”</b><span>tapped 9 min ago</span><strong className="amber">Disagrees</strong></div>
          <div><span>Rider location</span><b>At the restaurant counter</b><span>updated 20 sec ago</span><strong className="green">Reliable</strong></div>
          <div><span>Delivery estimate</span><b>“On time, 8:02 pm”</b><span>based on the ready tap</span><strong className="red">Can’t trust</strong></div>
        </div>
        <div className="journey-pattern">
          <div>
            <p className="section-label">Order journey</p>
            <dl>
              <dt>7:28</dt><dd>Order placed</dd>
              <dt>7:29</dt><dd>Accepted · 15 min prep promised</dd>
              <dt>7:41</dt><dd><b>Restaurant tapped “Food ready”</b></dd>
              <dt>7:42</dt><dd>Rider Ravi arrived</dd>
              <dt>7:50</dt><dd className="amber"><b>Still waiting 8 min · flagged</b></dd>
              <dt>8:02</dt><dd className="muted">Promised delivery time</dd>
            </dl>
          </div>
          <div>
            <p className="section-label">Pattern</p>
            <p>This restaurant tapped “ready” too early on <b>5 of 22 orders</b><br />today. Two more are in prep right now.</p>
            <u>See those 2 orders</u>
          </div>
        </div>
        <div className="suggested-actions">
          <span>Suggested</span>
          <button className={`primary ${sent ? 'sent' : ''}`} onClick={() => setSent(true)}>{sent ? 'Sent · waiting for reply' : 'Ask restaurant for the real ready time'}</button>
          <button className="secondary">Update customer to 8:09</button>
          <button className="secondary">Call restaurant</button>
        </div>
      </main>
    </div>
  )
}

function OrderBar({ id, food, time, note, color, width }: { id: string; food: string; time: string; note: string; color: string; width: string }) {
  return (
    <div className="order-bar">
      <div><span><b>{id}</b> · {food}</span><strong style={{ color }}>{time}</strong></div>
      <div className="bar-track"><i style={{ background: color, width }} /><em /></div>
      <p style={{ color }}>{note}</p>
    </div>
  )
}

function SplitScreen({ setScreen }: { setScreen: (screen: Screen) => void }) {
  const [tracking, setTracking] = useState<'idle' | 'sent' | 'accepted'>('idle')
  useEffect(() => {
    if (tracking !== 'sent') return
    const timer = window.setTimeout(() => setTracking('accepted'), 1400)
    return () => window.clearTimeout(timer)
  }, [tracking])
  return (
    <main className="split-screen">
      <div className="split-title">
        <div><p><b>P2</b> · Rider Amit · 2 orders</p><h1>Keep both orders with Amit, or split them?</h1><span>Amit picked up #8836 at 7:48 and is waiting at Tandoor Tales for #8840. The restaurant is running 14 minutes behind.</span></div>
        <div className="deadline"><b>11 min</b><span>until #8836 is late</span></div>
      </div>
      <div className="comparison">
        <section>
          <header><h2>Keep together</h2><span>Current plan</span></header>
          <p>Amit waits about 14 minutes for #8840, then delivers both.</p>
          <OrderBar id="#8836" food="Butter chicken" time="8:21" note="9 min late · food likely cold" color="#d6432c" width="96%" />
          <OrderBar id="#8840" food="Kebab platter" time="8:28" note="6 min late" color="#d6432c" width="100%" />
          <div className="cost"><span>No extra cost</span><span>Two late orders</span></div>
          <button className="secondary">Keep together</button>
        </section>
        <section className="recommended">
          <header><h2>Split</h2><span>Suggested</span></header>
          <p>Amit leaves now with #8836. Sana, free and 1.2 km away, picks up #8840.</p>
          <OrderBar id="#8836" food="Butter chicken" time="8:05" note="7 min early" color="#347b49" width="52%" />
          <OrderBar id="#8840" food="Kebab platter" time="8:24" note="2 min late · depends on the restaurant" color="#a97008" width="80%" />
          <div className="cost"><span>+₹35 rider pay</span><span>Sana has 60 sec to accept</span></div>
          <button className="primary" onClick={() => setTracking('sent')}>{tracking === 'idle' ? 'Split the orders' : tracking === 'sent' ? 'Sent' : 'Accepted'}</button>
        </section>
      </div>
      <p className="bar-note">The black tick on each bar is the delivery time promised to the customer.</p>
      <div className="tracking">
        <p>After you approve, the split is tracked here</p>
        <div>
          <article className={tracking === 'sent' ? 'current' : ''}><b>Sent</b><span>{tracking === 'idle' ? 'Offer sent to Sana · 0:12' : 'Offer sent to Sana · just now'}</span></article>
          <article className={tracking === 'accepted' ? 'active' : ''}><b>Accepted</b><span>{tracking === 'accepted' ? 'Sana is heading to Tandoor Tales' : 'Sana is heading to Tandoor Tales'}</span></article>
          <article><b>Declined</b><span>Offered to Imran next, 1.8 km away</span></article>
          <article><b>No reply</b><span>After 60 sec, the next rider is asked</span></article>
        </div>
      </div>
      {tracking === 'accepted' && <button className="back-after" onClick={() => setScreen('workspace')}>← Back to problems</button>}
    </main>
  )
}

function AllClear() {
  return (
    <main className="all-clear">
      <section className="clear-intro">
        <div>
          <p>All clear</p>
          <h1>Nothing needs you<br />right now.</h1>
          <span>Every live order in your zones is on track. The closest one is 18 minutes<br />from its deadline. New problems will appear here the moment they<br />start.</span>
        </div>
        <div className="clear-stats"><div><b>1,312</b><span>orders on track</span></div><div><b>18m</b><span>tightest margin</span></div></div>
      </section>
      <section className="clear-columns">
        <div className="watching">
          <header><span>Watching</span><span>might need you later</span></header>
          <div><p><b>Rain expected in Zone 4</b><span>Around 8:30 pm · may slow riders</span></p><span>~40 min</span></div>
          <div><p><b>Biryani House, Aundh</b><span>Prep getting 6 min slower than usual</span></p><span>18 min</span></div>
          <div><p><b>4 riders ending shifts in Zone 7</b><span>Rider supply will drop at 8:15 pm</span></p><span>25 min</span></div>
        </div>
        <div>
          <div className="help-card"><span>Elsewhere in the city</span><b>Zone 11 has 2 unclaimed P2s. Rahul already has 7 open.</b><button className="primary">Help with Zone 11</button></div>
          <p className="auto-note">In the last 30 minutes, 14 small issues were handled<br />automatically: delay messages and restaurant check-ins.<br /><u>Review them</u></p>
        </div>
      </section>
    </main>
  )
}

type Order = {
  id: string
  items: string
  customer: string
  rider: string
  time: string
  late?: boolean
  perishable?: boolean
  vip?: boolean
  waiting?: boolean
}

const affectedOrders: Order[] = [
  { id: '#8812', items: 'Kulfi falooda ×2', customer: 'VIP', rider: 'Neha · waiting 6m', time: '2 min late', late: true, perishable: true, vip: true, waiting: true },
  { id: '#8815', items: 'Paneer tikka, naan', customer: 'Regular', rider: 'Ravi · waiting 5m', time: '1 min late', late: true, waiting: true },
  { id: '#8819', items: 'Chicken biryani', customer: 'Regular', rider: 'Sana · waiting 4m', time: '1 min late', late: true, waiting: true },
  { id: '#8820', items: 'Dal makhani, rice', customer: 'New', rider: 'Imran · waiting 3m', time: 'now', late: true, waiting: true },
  { id: '#8824', items: 'Mango lassi ×3', customer: 'VIP', rider: 'Not assigned', time: '4 min', perishable: true, vip: true },
  { id: '#8827', items: 'Thali (veg)', customer: 'Regular', rider: 'Kiran · on the way', time: '6 min' },
  { id: '#8829', items: 'Butter chicken', customer: 'Regular', rider: 'Not assigned', time: '8 min' },
  { id: '#8833', items: 'Corporate lunch box ×6', customer: 'Business', rider: 'Not assigned', time: '11 min' },
  { id: '#8836', items: 'Pista ice cream ×2', customer: 'Regular', rider: 'Amit · waiting 2m', time: '13 min', perishable: true, waiting: true },
  { id: '#8840', items: 'Kebab platter', customer: 'Regular', rider: 'Amit · waiting 2m', time: '15 min', waiting: true },
  { id: '#8842', items: 'Mutton biryani', customer: 'New', rider: 'Not assigned', time: '17 min' },
  { id: '#8845', items: 'Fresh lime soda ×4', customer: 'Regular', rider: 'Not assigned', time: '19 min', perishable: true },
]

const filterLabels = [
  { id: 'all', label: 'All 41' },
  { id: 'late', label: 'Late 4' },
  { id: 'perishable', label: 'Perishable 6' },
  { id: 'vip', label: 'VIP 2' },
  { id: 'waiting', label: 'Rider waiting 9' },
] as const

function P1Detail({ setScreen, onResolve }: { setScreen: (screen: Screen) => void; onResolve: () => void }) {
  const [filter, setFilter] = useState<(typeof filterLabels)[number]['id']>('all')
  const [selected, setSelected] = useState<string[]>(['#8812', '#8815', '#8819'])
  const [allSelected, setAllSelected] = useState(false)
  const [showAll, setShowAll] = useState(false)
  const [bulkAction, setBulkAction] = useState<string | null>(null)
  const [reason, setReason] = useState('POS offline 6+ min, restaurant unreachable')
  const [pauseState, setPauseState] = useState<'idle' | 'working'>('idle')
  const [contactState, setContactState] = useState<Record<string, string>>({
    manager: 'No answer · 2 calls',
    owner: 'Not tried yet',
    support: 'Ticket sent · waiting 3 min',
  })
  const [resolveConfirm, setResolveConfirm] = useState(false)

  const filtered = affectedOrders.filter((order) => filter === 'all' || order[filter])
  const visible = (showAll ? filtered : filtered.slice(0, 8))
  const selectedVisible = visible.filter((order) => selected.includes(order.id))
  const toggleOrder = (id: string) => {
    setAllSelected(false)
    setSelected((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id])
  }
  const toggleVisible = () => {
    const everyVisible = visible.every((order) => selected.includes(order.id))
    setAllSelected(false)
    setSelected((current) => everyVisible
      ? current.filter((id) => !visible.some((order) => order.id === id))
      : Array.from(new Set([...current, ...visible.map((order) => order.id)])))
  }
  const contact = (key: string, result: string) => {
    setContactState((current) => ({ ...current, [key]: 'Calling…' }))
    window.setTimeout(() => setContactState((current) => ({ ...current, [key]: result })), 900)
  }

  const selectedCount = allSelected ? 41 : selected.length
  return (
    <main className="p1-page">
      <section className="p1-main">
        <div className="p1-kicker"><b>P1</b> · Restaurant problem · Zone 4, Baner · opened 7:52 pm · you're on it</div>
        <h1>Spice Route Kitchen's billing system is offline</h1>
        <div className="p1-metrics">
          <div><b>41</b><span>orders stuck</span></div>
          <div><b className="red">4</b><span>already late</span></div>
          <div><b>6</b><span>perishable</span></div>
          <div><b>9</b><span>riders waiting</span></div>
          <div><b>₹23.4k</b><span>at stake</span></div>
        </div>
        <section className="evidence">
          <h2>Why we think it's the billing system</h2>
          <div><span>7:52</span><p>Last order accepted by the restaurant’s billing system</p></div>
          <div><span>7:52 →</span><p>0 of 41 new orders accepted since then (usually under 1 min)</p></div>
          <div><span>7:55</span><p>Restaurant phone not answered, 2 calls</p></div>
          <div><span>12 Nov</span><p>Same pattern here before: billing system restart took 24 min</p></div>
        </section>
        <section className="affected">
          <div className="affected-tabs">
            <h2>Affected orders</h2>
            {filterLabels.map((item) => <button key={item.id} className={filter === item.id ? 'active' : ''} onClick={() => setFilter(item.id)}>{item.label}</button>)}
          </div>
          <div className="bulk-bar">
            <b>{allSelected ? 'All 41 selected' : `${selectedCount} selected`}</b>
            {allSelected
              ? <button className="bulk-select" onClick={() => { setAllSelected(false); setSelected([]) }}>Clear selection</button>
              : <button className="bulk-select" onClick={() => { setAllSelected(true); setSelected([]) }}>Select all 41</button>}
            <i />
            {['Move to another restaurant', 'Message customers', 'Give credit', 'Cancel orders'].map((action) => <button key={action} className="bulk-link" onClick={() => setBulkAction(action)}>{action}</button>)}
            {bulkAction && (
              <div className="bulk-confirm">
                <b>{bulkAction === 'Message customers' ? `Message ${selectedCount} customers?` : `${bulkAction} for ${selectedCount} orders?`}</b>
                <div><button onClick={() => setBulkAction(null)}>Cancel</button><button className="primary small" onClick={() => setBulkAction(null)}>Confirm</button></div>
              </div>
            )}
          </div>
          <div className="orders-table">
            <div className="orders-head">
              <input type="checkbox" aria-label="Select all visible orders" checked={visible.length > 0 && selectedVisible.length === visible.length} onChange={toggleVisible} />
              <span>Order</span><span>Items</span><span>Customer</span><span>Rider</span><span>Time left</span>
            </div>
            {visible.map((order) => (
              <div className={`order-row ${selected.includes(order.id) || allSelected ? 'selected' : ''}`} key={order.id}>
                <input type="checkbox" checked={allSelected || selected.includes(order.id)} onChange={() => toggleOrder(order.id)} />
                <b>{order.id}</b><span>{order.items}</span><span className={order.vip ? 'red' : ''}>{order.customer}</span><span>{order.rider}</span><strong className={order.late ? 'red' : ''}>{order.time}</strong>
              </div>
            ))}
          </div>
          {!showAll && filter === 'all' && <p className="more-orders">33 more orders · <button onClick={() => setShowAll(true)}>Show all</button></p>}
        </section>
      </section>
      <aside className="p1-rail">
        <div className="rail-actions">
          <button className="secondary">Add a helper</button>
          <button className="secondary">Hand off</button>
          <button className="secondary" onClick={() => setResolveConfirm(true)}>Mark resolved</button>
          {resolveConfirm && <div className="resolve-confirm"><b>Mark this problem resolved?</b><div><button onClick={() => setResolveConfirm(false)}>Cancel</button><button className="primary small" onClick={() => { onResolve(); setScreen('workspace') }}>Confirm</button></div></div>}
        </div>
        <section className="p1-fix">
          <p>Suggested fix · needs your approval and a reason</p>
          <ol><li>Pause the restaurant for 30 minutes</li><li>Tell all 41 customers and offer cancel or wait</li><li>Release the 9 waiting riders</li><li>₹50 credit to the 4 late orders</li></ol>
          <label htmlFor="pause-reason">Reason</label>
          <input id="pause-reason" value={reason} onChange={(event) => setReason(event.target.value)} />
          <button className="primary" disabled={!reason.trim()} onClick={() => setPauseState('working')}>{pauseState === 'working' ? 'Paused · notifying customers…' : 'Pause and notify 41 customers'}</button>
          <p>Reversible: you can un-pause any time. Same fix<br />worked on 12 Nov in 24 min.</p>
        </section>
        <section className="contacts">
          <h2>Contact</h2>
          <div><p><b>Restaurant manager · Rohit</b><span className={contactState.manager.includes('No answer') ? 'amber' : ''}>{contactState.manager}</span></p><button className="secondary" onClick={() => contact('manager', 'No answer')}>Call again</button></div>
          <div><p><b>Owner · Meera</b><span>{contactState.owner}</span></p><button className="secondary" onClick={() => contact('owner', 'Connected')}>Call</button></div>
          <div><p><b>Billing system support</b><span>{contactState.support}</span></p><button className="secondary" onClick={() => contact('support', 'Connected')}>View</button></div>
        </section>
        <section className="activity">
          <h2>Activity</h2>
          {pauseState === 'working' && <div><span>7:59</span><p>You paused the restaurant</p></div>}
          <div><span>7:52</span><p>Billing system stopped accepting orders</p></div>
          <div><span>7:55</span><p>41 delay alerts grouped into this problem</p></div>
          <div><span>7:56</span><p>Delay message sent to 12 customers (automatic)</p></div>
          <div><span>7:57</span><p>You claimed this problem</p></div>
          <div><span>7:58</span><p>You called the manager · no answer</p></div>
        </section>
      </aside>
    </main>
  )
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('workspace')
  const [billingResolved, setBillingResolved] = useState(false)
  return (
    <div className="app-shell">
      <Header screen={screen} setScreen={setScreen} />
      {screen === 'workspace' && <Workspace setScreen={setScreen} resolved={billingResolved} />}
      {screen === 'investigate' && <Investigate setScreen={setScreen} />}
      {screen === 'split' && <SplitScreen setScreen={setScreen} />}
      {screen === 'clear' && <AllClear />}
      {screen === 'p1detail' && <P1Detail setScreen={setScreen} onResolve={() => setBillingResolved(true)} />}
    </div>
  )
}

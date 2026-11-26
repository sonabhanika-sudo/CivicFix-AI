import { useEffect, useMemo, useState } from 'react'
import { supabase } from './supabase'
import './App.css'

import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import 'leaflet.heat'

import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  useMap,
  useMapEvents,
} from 'react-leaflet'

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'

// ---------------- CONSTANTS ----------------

const STATUS_OPTIONS = [
  'Submitted',
  'Assigned',
  'In Progress',
  'Pending Verification',
  'Resolved',
  'Reopened',
]

const CATEGORY_OPTIONS = [
  { value: 'road', label: 'Road' },
  { value: 'water', label: 'Water' },
  { value: 'electricity', label: 'Electricity' },
  { value: 'garbage', label: 'Garbage' },
  { value: 'drainage', label: 'Drainage' },
  { value: 'fire', label: 'Fire' },
  { value: 'sanitation', label: 'Sanitation' },
  { value: 'public_safety', label: 'Public Safety' },
  { value: 'traffic', label: 'Traffic' },
  { value: 'parks', label: 'Parks & Gardens' },
  { value: 'stray_animals', label: 'Stray Animals' },
  { value: 'noise', label: 'Noise' },
  { value: 'construction', label: 'Construction' },
  { value: 'other', label: 'Other' },
]

const CATEGORY_COLORS = {
  road: '#087d78',
  water: '#3498db',
  electricity: '#f39c12',
  garbage: '#e74c3c',
  drainage: '#8e44ad',
  fire: '#c0392b',
  sanitation: '#16a085',
  public_safety: '#34495e',
  traffic: '#d35400',
  parks: '#27ae60',
  stray_animals: '#9b59b6',
  noise: '#7f8c8d',
  construction: '#795548',
  other: '#95a5a6',
}

const DEPARTMENT_MAPPING = {
  road: 'Road & Infrastructure Department',
  water: 'Water Supply Department',
  electricity: 'Electricity Department',
  garbage: 'Solid Waste Management Department',
  drainage: 'Drainage Department',
  fire: 'Fire & Emergency Services',
  sanitation: 'Public Health & Sanitation Department',
  public_safety: 'Public Safety Department',
  traffic: 'Traffic Management Department',
  parks: 'Parks & Horticulture Department',
  stray_animals: 'Animal Control Department',
  noise: 'Public Safety Department',
  construction: 'Road & Infrastructure Department',
  other: 'Municipal Administration Department',
}

function getCategoryLabel(category) {
  return (
    CATEGORY_OPTIONS.find((item) => item.value === category)?.label ||
    'Other'
  )
}

// ---------------- CATEGORY DETECTION ----------------

function detectCategory(text) {
  const value = text.toLowerCase()

  if (
    value.includes('fire') ||
    value.includes('aag') ||
    value.includes('आग') ||
    value.includes('burning') ||
    value.includes('smoke') ||
    value.includes('धुआं') ||
    value.includes('fire brigade') ||
    value.includes('short circuit')
  ) return 'fire'

  if (
    value.includes('electricity') ||
    value.includes('streetlight') ||
    value.includes('street light') ||
    value.includes('electric pole') ||
    value.includes('power cut') ||
    value.includes('power failure') ||
    value.includes('bijli') ||
    value.includes('बिजली') ||
    value.includes('wire') ||
    value.includes('transformer') ||
    value.includes('voltage') ||
    value.includes('electric')
  ) return 'electricity'

  if (
    value.includes('drain') ||
    value.includes('sewer') ||
    value.includes('naali') ||
    value.includes('नाली') ||
    value.includes('nala') ||
    value.includes('नाला') ||
    value.includes('sewage') ||
    value.includes('manhole') ||
    value.includes('जलभराव') ||
    value.includes('waterlogging')
  ) return 'drainage'

  if (
    value.includes('water') ||
    value.includes('pipeline') ||
    value.includes('leak') ||
    value.includes('paani') ||
    value.includes('पानी') ||
    value.includes('tap') ||
    value.includes('nal ka pani') ||
    value.includes('नल') ||
    value.includes('water supply') ||
    value.includes('dirty water')
  ) return 'water'

  if (
    value.includes('garbage') ||
    value.includes('waste') ||
    value.includes('kachra') ||
    value.includes('कचरा') ||
    value.includes('dustbin') ||
    value.includes('rubbish') ||
    value.includes('trash') ||
    value.includes('litter') ||
    value.includes('कूड़ा')
  ) return 'garbage'

  if (
    value.includes('sanitation') ||
    value.includes('cleanliness') ||
    value.includes('public toilet') ||
    value.includes('dirty toilet') ||
    value.includes('toilet cleaning') ||
    value.includes('safai') ||
    value.includes('सफाई') ||
    value.includes('गंदगी') ||
    value.includes('unclean area')
  ) return 'sanitation'

  if (
    value.includes('traffic') ||
    value.includes('traffic jam') ||
    value.includes('signal') ||
    value.includes('traffic light') ||
    value.includes('parking problem') ||
    value.includes('wrong parking') ||
    value.includes('road blockage') ||
    value.includes('जाम') ||
    value.includes('ट्रैफिक')
  ) return 'traffic'

  if (
    value.includes('stray dog') ||
    value.includes('street dog') ||
    value.includes('stray animal') ||
    value.includes('street animal') ||
    value.includes('animal bite') ||
    value.includes('dog bite') ||
    value.includes('cattle') ||
    value.includes('cow on road') ||
    value.includes('आवारा पशु') ||
    value.includes('आवारा कुत्ता') ||
    value.includes('आवारा जानवर')
  ) return 'stray_animals'

  if (
    value.includes('park') ||
    value.includes('garden') ||
    value.includes('tree') ||
    value.includes('trees') ||
    value.includes('plantation') ||
    value.includes('playground') ||
    value.includes('पेड़') ||
    value.includes('पार्क') ||
    value.includes('बगीचा')
  ) return 'parks'

  if (
    value.includes('noise') ||
    value.includes('loud music') ||
    value.includes('loudspeaker') ||
    value.includes('sound pollution') ||
    value.includes('ध्वनि प्रदूषण') ||
    value.includes('तेज आवाज') ||
    value.includes('शोर')
  ) return 'noise'

  if (
    value.includes('construction') ||
    value.includes('building work') ||
    value.includes('illegal construction') ||
    value.includes('construction material') ||
    value.includes('building material') ||
    value.includes('निर्माण') ||
    value.includes('अवैध निर्माण')
  ) return 'construction'

  if (
    value.includes('public safety') ||
    value.includes('unsafe area') ||
    value.includes('broken railing') ||
    value.includes('damaged railing') ||
    value.includes('unsafe building') ||
    value.includes('open manhole') ||
    value.includes('खुला मैनहोल')
  ) return 'public_safety'

  if (
    value.includes('road') ||
    value.includes('pothole') ||
    value.includes('broken road') ||
    value.includes('damaged road') ||
    value.includes('sadak') ||
    value.includes('सड़क') ||
    value.includes('gaddha') ||
    value.includes('gadha') ||
    value.includes('गड्ढा') ||
    value.includes('tuta hua') ||
    value.includes('टूटी सड़क') ||
    value.includes('footpath') ||
    value.includes('sidewalk')
  ) return 'road'

  return 'other'
}

// ---------------- PRIORITY DETECTION ----------------

function detectPriority(text, category) {
  const value = text.toLowerCase()

  if (
    category === 'fire' ||
    value.includes('open manhole') ||
    value.includes('accident') ||
    value.includes('emergency') ||
    value.includes('major fire') ||
    value.includes('electric wire hanging') ||
    value.includes('live wire') ||
    value.includes('खुला मैनहोल')
  ) {
    return {
      priority: 'Emergency',
      reason: 'Potential immediate safety risk',
    }
  }

  if (
    value.includes('overflow') ||
    value.includes('flood') ||
    value.includes('major') ||
    value.includes('broken road') ||
    value.includes('sewage') ||
    value.includes('waterlogging') ||
    category === 'public_safety'
  ) {
    return {
      priority: 'High',
      reason: 'Major public infrastructure or safety issue',
    }
  }

  if (
    category === 'road' ||
    category === 'water' ||
    category === 'drainage' ||
    category === 'electricity' ||
    category === 'traffic'
  ) {
    return {
      priority: 'High',
      reason: 'Public infrastructure requires attention',
    }
  }

  if (
    category === 'garbage' ||
    category === 'sanitation' ||
    category === 'stray_animals' ||
    category === 'construction'
  ) {
    return {
      priority: 'Medium',
      reason: 'Public service issue reported',
    }
  }

  return {
    priority: 'Low',
    reason: 'Routine complaint',
  }
}

// ---------------- PENDING DURATION ----------------

function getPendingDuration(createdAt) {
  const createdTime = new Date(createdAt).getTime()

  if (Number.isNaN(createdTime)) return 'Unavailable'

  const elapsed = Math.max(0, Date.now() - createdTime)

  const days = Math.floor(elapsed / (1000 * 60 * 60 * 24))
  const hours = Math.floor(
    (elapsed % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
  )

  if (days > 0) {
    return `${days} day(s), ${hours} hour(s)`
  }

  return `${hours} hour(s)`
}

// ---------------- LOCATION PICKER ----------------

function LocationPicker({ latitude, longitude, onLocationSelect }) {
  useMapEvents({
    click(e) {
      onLocationSelect(
        String(e.latlng.lat),
        String(e.latlng.lng)
      )
    },
  })

  return latitude && longitude ? (
    <CircleMarker
      center={[Number(latitude), Number(longitude)]}
      radius={10}
      pathOptions={{
        color: '#087d78',
        fillColor: '#12a89e',
        fillOpacity: 1,
      }}
    >
      <Popup>Selected Complaint Location</Popup>
    </CircleMarker>
  ) : null
}

// ---------------- HEATMAP LAYER ----------------

function HeatmapLayer({ points }) {
  const map = useMap()

  useEffect(() => {
    if (!L.heatLayer) {
      console.error('Leaflet heat plugin is not loaded.')
      return
    }

    if (points.length === 0) return

    const heatLayer = L.heatLayer(points, {
      radius: 30,
      blur: 25,
      maxZoom: 17,
      minOpacity: 0.35,
      max: 1,
      gradient: {
        0.2: '#00ff00',
        0.4: '#7fff00',
        0.6: '#ffff00',
        0.8: '#ff9900',
        1.0: '#ff0000',
      },
    })

    heatLayer.addTo(map)

    return () => {
      map.removeLayer(heatLayer)
    }
  }, [map, points])

  return null
}

// ---------------- COMPLAINT MAP ----------------

function ComplaintMap({ complaints }) {
  const validComplaints = useMemo(() => {
    return complaints.filter(
      (item) =>
        item.latitude !== null &&
        item.longitude !== null &&
        Number.isFinite(Number(item.latitude)) &&
        Number.isFinite(Number(item.longitude))
    )
  }, [complaints])

  const heatPoints = useMemo(() => {
    return validComplaints.map((item) => {
      let intensity = 0.5

      if (item.priority === 'Emergency') intensity = 1
      else if (item.priority === 'High') intensity = 0.85
      else if (item.priority === 'Medium') intensity = 0.65

      return [
        Number(item.latitude),
        Number(item.longitude),
        intensity,
      ]
    })
  }, [validComplaints])

  return (
    <div className="map-container">
      <MapContainer
        center={[26.9124, 75.7873]}
        zoom={12}
        style={{ height: '400px', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <HeatmapLayer points={heatPoints} />

        {validComplaints.map((item) => (
          <CircleMarker
            key={item.id}
            center={[
              Number(item.latitude),
              Number(item.longitude),
            ]}
            radius={6}
            pathOptions={{
              color: '#087d78',
              fillColor: '#12a89e',
              fillOpacity: 0.9,
            }}
          >
            <Popup>
              <strong>{item.title}</strong>
              <br />
              Category: {getCategoryLabel(item.category)}
              <br />
              Priority: {item.priority}
              <br />
              Status: {item.status}
              {item.photo_url && (
                <>
                  <br />
                  <a
                    href={item.photo_url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View Complaint Photo
                  </a>
                </>
              )}
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>

      <div className="heatmap-legend">
        <strong>Complaint Density</strong>
        <div className="legend-items">
          <span>🟢 Low</span>
          <span>🟡 Medium</span>
          <span>🔴 High</span>
        </div>
      </div>
    </div>
  )
}

// ---------------- HOTSPOT CHART ----------------

function HotspotChart({ complaints }) {
  const chartData = useMemo(() => {
    const groupedData = {}

    complaints.forEach((item) => {
      const date = new Date(item.created_at)

      if (Number.isNaN(date.getTime())) return

      const month = date.toLocaleString('en-IN', {
        month: 'short',
        year: '2-digit',
      })

      const monthKey = `${date.getFullYear()}-${String(
        date.getMonth() + 1
      ).padStart(2, '0')}`

      const ward = item.ward?.trim() || 'Ward Not Specified'
      const key = `${monthKey}-${ward}`

      if (!groupedData[key]) {
        groupedData[key] = {
          monthKey,
          label: `${ward} (${month})`,
        }

        CATEGORY_OPTIONS.forEach((category) => {
          groupedData[key][category.value] = 0
        })
      }

      const category = (item.category || 'other').toLowerCase()

      if (groupedData[key][category] !== undefined) {
        groupedData[key][category] += 1
      } else {
        groupedData[key].other += 1
      }
    })

    const sortedData = Object.values(groupedData).sort(
      (a, b) => a.monthKey.localeCompare(b.monthKey)
    )

    const recentMonths = [
      ...new Set(sortedData.map((item) => item.monthKey)),
    ].slice(-6)

    return sortedData.filter((item) =>
      recentMonths.includes(item.monthKey)
    )
  }, [complaints])

  return (
    <div className="chart-container">
      {chartData.length === 0 ? (
        <p className="empty-state">
          No hotspot data available yet.
        </p>
      ) : (
        <ResponsiveContainer width="100%" height={420}>
          <BarChart
            data={chartData}
            margin={{
              top: 20,
              right: 20,
              left: 10,
              bottom: 90,
            }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="label"
              angle={-35}
              textAnchor="end"
              interval={0}
              height={100}
              tick={{ fontSize: 11 }}
            />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Legend verticalAlign="top" height={65} />

            {CATEGORY_OPTIONS.map((category) => (
              <Bar
                key={category.value}
                dataKey={category.value}
                name={category.label}
                stackId="complaints"
                fill={CATEGORY_COLORS[category.value]}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}

// ---------------- MAIN APP ----------------

function App() {
  const [session, setSession] = useState(null)
  const [user, setUser] = useState(null)
  const [role, setRole] = useState('citizen')

  const [loading, setLoading] = useState(true)
  const [authLoading, setAuthLoading] = useState(false)
  const [isSignup, setIsSignup] = useState(false)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const [complaints, setComplaints] = useState([])
  const [departments, setDepartments] = useState([])
  const [escalationHistory, setEscalationHistory] = useState([])

  const [notifications, setNotifications] = useState([])
  const [showNotifications, setShowNotifications] = useState(false)
  const [notificationLoading, setNotificationLoading] = useState(false)

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [ward, setWard] = useState('')
  const [latitude, setLatitude] = useState('')
  const [longitude, setLongitude] = useState('')

  // Photo upload states
  const [photoFile, setPhotoFile] = useState(null)
  const [photoPreview, setPhotoPreview] = useState('')

  const [formLoading, setFormLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [priorityFilter, setPriorityFilter] = useState('All')
  const [escalatedFilter, setEscalatedFilter] = useState('All')

  function getDepartmentId(category) {
    const departmentName = DEPARTMENT_MAPPING[category]

    const department = departments.find(
      (item) => item.name === departmentName
    )

    return department?.id ?? null
  }

  // ---------------- PHOTO PREVIEW ----------------

  useEffect(() => {
    if (!photoFile) {
      setPhotoPreview('')
      return
    }

    const previewUrl = URL.createObjectURL(photoFile)
    setPhotoPreview(previewUrl)

    return () => {
      URL.revokeObjectURL(previewUrl)
    }
  }, [photoFile])

  // ---------------- PHOTO SELECTION ----------------

  function handlePhotoChange(e) {
    const file = e.target.files?.[0]

    if (!file) return

    setError('')
    setMessage('')

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file.')
      e.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must be less than 5 MB.')
      e.target.value = ''
      return
    }

    setPhotoFile(file)
  }

  // ---------------- UPLOAD COMPLAINT PHOTO ----------------

  async function uploadComplaintPhoto() {
    if (!photoFile) return null

    const fileExtension =
      photoFile.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') ||
      'jpg'

    const filePath = `${user.id}/${Date.now()}-${Math.random()
      .toString(36)
      .slice(2)}.${fileExtension}`

    const { error: uploadError } = await supabase.storage
      .from('photos')
      .upload(filePath, photoFile, {
        cacheControl: '3600',
        upsert: false,
        contentType: photoFile.type,
      })

    if (uploadError) throw uploadError

    const { data } = supabase.storage
      .from('photos')
      .getPublicUrl(filePath)

    return data.publicUrl
  }

  // ---------------- AUTH SESSION ----------------

  useEffect(() => {
    let mounted = true

    async function initialize() {
      const {
        data: { session },
      } = await supabase.auth.getSession()

      if (mounted) {
        setSession(session)
        setUser(session?.user ?? null)
        setLoading(false)
      }
    }

    initialize()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      setUser(session?.user ?? null)
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  // ---------------- FETCH USER ROLE ----------------

  useEffect(() => {
    if (user) {
      fetchUserRole()
    } else {
      setRole('citizen')
      setComplaints([])
      setDepartments([])
      setEscalationHistory([])
      setNotifications([])
      setShowNotifications(false)
    }
  }, [user])

  async function fetchUserRole() {
    const { data, error } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle()

    if (error) {
      console.error('Role error:', error.message)
      setRole('citizen')
      return
    }

    setRole(data?.role || 'citizen')
  }

  // ---------------- FETCH COMPLAINTS ----------------

  useEffect(() => {
    if (user) {
      fetchComplaints()
    }
  }, [user, role])

  async function fetchComplaints() {
    const { data, error } = await supabase
      .from('complaints')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Complaint fetch error:', error.message)
      setError(error.message)
      return
    }

    setComplaints(data || [])
  }

  // ---------------- FETCH DEPARTMENTS ----------------

  useEffect(() => {
    if (user) {
      fetchDepartments()
    } else {
      setDepartments([])
    }
  }, [user])

  async function fetchDepartments() {
    const { data, error } = await supabase
      .from('departments')
      .select('*')
      .order('id')

    if (error) {
      console.error('Department fetch error:', error.message)
      setError(error.message)
      return
    }

    setDepartments(data || [])
  }

  // ---------------- FETCH ESCALATION HISTORY ----------------

  async function fetchEscalationHistory() {
    if (role !== 'admin') return

    const { data, error } = await supabase
      .from('escalation_history')
      .select('*')
      .order('escalated_at', { ascending: false })

    if (error) {
      console.error('Escalation history error:', error.message)
      setError(error.message)
      return
    }

    setEscalationHistory(data || [])
  }

  useEffect(() => {
    if (user && role === 'admin') {
      fetchEscalationHistory()
    } else {
      setEscalationHistory([])
    }
  }, [user, role])

  // ---------------- FETCH NOTIFICATIONS ----------------

  async function fetchNotifications() {
    if (!user || role === 'admin') return

    setNotificationLoading(true)

    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Notification error:', error.message)
      setError(error.message)
    } else {
      setNotifications(data || [])
    }

    setNotificationLoading(false)
  }

  // ---------------- NOTIFICATION EFFECT ----------------

  useEffect(() => {
    if (user && role !== 'admin') {
      fetchNotifications()
    } else {
      setNotifications([])
      setShowNotifications(false)
    }
  }, [user, role])

  // ---------------- REALTIME NOTIFICATIONS ----------------

  useEffect(() => {
    if (!user || role === 'admin') return

    const channel = supabase
      .channel(`notifications-${user.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          setNotifications((previous) => {
            const alreadyExists = previous.some(
              (item) => item.id === payload.new.id
            )

            if (alreadyExists) return previous

            return [payload.new, ...previous]
          })
        }
      )
      .subscribe((status) => {
        console.log('Notification Realtime status:', status)
      })

    return () => {
      supabase.removeChannel(channel)
    }
  }, [user, role])

  // ---------------- MARK NOTIFICATION READ ----------------

  async function markNotificationRead(id) {
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id', id)
      .eq('user_id', user.id)

    if (error) {
      setError(error.message)
      return
    }

    setNotifications((previous) =>
      previous.map((item) =>
        item.id === id
          ? { ...item, is_read: true }
          : item
      )
    )
  }

  const unreadNotifications = notifications.filter(
    (item) => !item.is_read
  ).length

  // ---------------- SIGN UP ----------------

  async function handleSignup(e) {
    e.preventDefault()
    setAuthLoading(true)
    setError('')
    setMessage('')

    const { error } = await supabase.auth.signUp({
      email,
      password,
    })

    if (error) {
      setError(error.message)
    } else {
      setMessage('Account created successfully. Please login.')
      setIsSignup(false)
      setPassword('')
    }

    setAuthLoading(false)
  }

  // ---------------- LOGIN ----------------

  async function handleLogin(e) {
    e.preventDefault()
    setAuthLoading(true)
    setError('')
    setMessage('')

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      setError(error.message)
    }

    setAuthLoading(false)
  }

  // ---------------- LOGOUT ----------------

  async function handleLogout() {
    await supabase.auth.signOut()
    setUser(null)
    setSession(null)
    setComplaints([])
    setDepartments([])
    setEscalationHistory([])
    setNotifications([])
    setShowNotifications(false)
    setPhotoFile(null)
  }

  // ---------------- GET LOCATION ----------------

  function getLocation() {
    setError('')
    setMessage('')

    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.')
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLatitude(String(position.coords.latitude))
        setLongitude(String(position.coords.longitude))
        setMessage('Location captured successfully!')
      },
      () => {
        setError('Unable to get location. Please allow location access.')
      }
    )
  }

  // ---------------- SUBMIT COMPLAINT ----------------

  async function handleComplaintSubmit(e) {
    e.preventDefault()
    setError('')
    setMessage('')

    if (!title.trim() || !description.trim()) {
      setError('Please enter complaint title and description.')
      return
    }

    if (!latitude || !longitude) {
      setError('Please select your location on the map or capture your location.')
      return
    }

    setFormLoading(true)

    try {
      const combinedText = `${title.trim()} ${description.trim()}`
      const category = detectCategory(combinedText)

      const priorityData = detectPriority(
        combinedText,
        category
      )

      const departmentId = getDepartmentId(category)

      if (!departmentId) {
        throw new Error(
          `Department not found for ${getCategoryLabel(category)}. Please refresh the page and try again.`
        )
      }

      const {
        data: duplicateId,
        error: duplicateError,
      } = await supabase.rpc('find_duplicate_complaint', {
        p_category: category,
        p_latitude: Number(latitude),
        p_longitude: Number(longitude),
        p_description: combinedText,
      })

      if (duplicateError) throw duplicateError

      const photoUrl = await uploadComplaintPhoto()

      const complaintData = {
        title: title.trim(),
        description: description.trim(),
        category,
        priority: priorityData.priority,
        priority_reason: priorityData.reason,
        latitude: Number(latitude),
        longitude: Number(longitude),
        ward: ward.trim() || null,
        status: 'Submitted',
        created_by: user.id,
        duplicate_of: duplicateId || null,
        department_id: departmentId,
        photo_url: photoUrl,
      }

      const { error: insertError } = await supabase
        .from('complaints')
        .insert([complaintData])

      if (insertError) throw insertError

      setMessage(
        duplicateId
          ? `Complaint submitted! Similar complaint found within 100 metres and linked. Category: ${getCategoryLabel(category)}. Department: ${DEPARTMENT_MAPPING[category]}.`
          : `Complaint submitted successfully! Category: ${getCategoryLabel(category)}, Priority: ${priorityData.priority}, Department: ${DEPARTMENT_MAPPING[category]}.`
      )

      setTitle('')
      setDescription('')
      setWard('')
      setLatitude('')
      setLongitude('')
      setPhotoFile(null)

      await fetchComplaints()
    } catch (err) {
      console.error('Complaint submission error:', err)
      setError(err.message || 'Unable to submit complaint.')
    } finally {
      setFormLoading(false)
    }
  }

  // ---------------- UPDATE STATUS ----------------

  async function updateStatus(id, newStatus) {
    setError('')
    setMessage('')

    const { error } = await supabase
      .from('complaints')
      .update({ status: newStatus })
      .eq('id', id)

    if (error) {
      setError(error.message)
      return
    }

    setMessage('Complaint status updated successfully.')
    await fetchComplaints()
  }

  // ---------------- ASSIGN DEPARTMENT ----------------

  async function assignDepartment(id, departmentId) {
    setError('')
    setMessage('')

    const selectedDepartmentId =
      departmentId === '' ? null : Number(departmentId)

    const { data, error } = await supabase
      .from('complaints')
      .update({
        department_id: selectedDepartmentId,
      })
      .eq('id', id)
      .select()

    if (error) {
      console.error('Department assignment error:', error)
      setError(error.message)
      return
    }

    if (!data || data.length === 0) {
      setError('Department assignment failed. Please check admin permissions.')
      return
    }

    setMessage('Department assigned successfully!')
    await fetchComplaints()
  }

  // ---------------- FILTER COMPLAINTS ----------------

  const filteredComplaints = useMemo(() => {
    return complaints.filter((item) => {
      const searchMatch =
        (item.title || '').toLowerCase().includes(search.toLowerCase()) ||
        (item.description || '').toLowerCase().includes(search.toLowerCase())

      const categoryMatch =
        categoryFilter === 'All' || item.category === categoryFilter

      const statusMatch =
        statusFilter === 'All' || item.status === statusFilter

      const priorityMatch =
        priorityFilter === 'All' || item.priority === priorityFilter

      const escalationMatch =
        role !== 'admin' ||
        escalatedFilter === 'All' ||
        (escalatedFilter === 'Escalated' && item.is_escalated === true) ||
        (escalatedFilter === 'Not Escalated' && item.is_escalated !== true)

      return (
        searchMatch &&
        categoryMatch &&
        statusMatch &&
        priorityMatch &&
        escalationMatch
      )
    })
  }, [
    complaints,
    search,
    categoryFilter,
    statusFilter,
    priorityFilter,
    escalatedFilter,
    role,
  ])

  // ---------------- DASHBOARD STATS ----------------

  const totalComplaints = complaints.length

  const pendingComplaints = complaints.filter(
    (item) => item.status !== 'Resolved'
  ).length

  const resolvedComplaints = complaints.filter(
    (item) => item.status === 'Resolved'
  ).length

  const highPriorityComplaints = complaints.filter(
    (item) =>
      item.priority === 'High' ||
      item.priority === 'Emergency'
  ).length

  const escalatedComplaints = complaints.filter(
    (item) => item.is_escalated === true
  ).length

  // ---------------- LOADING SCREEN ----------------

  if (loading) {
    return (
      <div className="loading-screen">
        <h2>CivicFix AI</h2>
        <p>Loading your dashboard...</p>
      </div>
    )
  }

  // ---------------- LOGIN / SIGNUP SCREEN ----------------

  if (!user) {
    return (
      <div className="auth-page">
        <div className="auth-left">
          <div className="auth-brand">
            <h1>CivicFix AI</h1>
            <p>Smart City Complaint Management System</p>
          </div>

          <div className="auth-content">
            <h2>Build a Better City Together.</h2>
            <p>
              Report civic issues, track complaints and
              help make your city cleaner and safer.
            </p>
          </div>

          <p className="auth-footer">
            Smart City | Better Tomorrow
          </p>
        </div>

        <div className="auth-right">
          <form
            className="auth-form"
            onSubmit={isSignup ? handleSignup : handleLogin}
          >
            <h2>
              {isSignup ? 'Create Account' : 'Welcome Back'}
            </h2>

            <p>
              {isSignup
                ? 'Sign up to report civic issues.'
                : 'Login to access your dashboard.'}
            </p>

            {message && (
              <div className="success-message">{message}</div>
            )}

            {error && (
              <div className="error-message">{error}</div>
            )}

            <label>Email Address</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <label>Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={6}
              required
            />

            <button type="submit" disabled={authLoading}>
              {authLoading
                ? 'Please wait...'
                : isSignup
                  ? 'Create Account'
                  : 'Login'}
            </button>

            <p className="auth-switch">
              {isSignup
                ? 'Already have an account?'
                : "Don't have an account?"}

              <span
                onClick={() => {
                  setIsSignup(!isSignup)
                  setError('')
                  setMessage('')
                }}
              >
                {isSignup ? ' Login' : ' Sign Up'}
              </span>
            </p>
          </form>
        </div>
      </div>
    )
  }

  // ---------------- MAIN DASHBOARD ----------------

  return (
    <div className="app-container">
      <nav className="navbar">
        <div>
          <h2>CivicFix AI</h2>
          <span>Smart City Complaint System</span>
        </div>

        <div className="navbar-right">

          {role !== 'admin' && (
            <div className="notification-wrapper">

              <button
                className="notification-bell"
                onClick={() => {
                  setShowNotifications(!showNotifications)

                  if (!showNotifications) {
                    fetchNotifications()
                  }
                }}
                aria-label="Notifications"
              >
                🔔

                {unreadNotifications > 0 && (
                  <span className="notification-count">
                    {unreadNotifications}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="notification-dropdown">

                  <div className="notification-header">
                    <h3>Notifications</h3>

                    <button
                      onClick={fetchNotifications}
                      aria-label="Refresh notifications"
                    >
                      ↻
                    </button>
                  </div>

                  {notificationLoading ? (
                    <p className="notification-empty">
                      Loading notifications...
                    </p>
                  ) : notifications.length === 0 ? (
                    <p className="notification-empty">
                      No notifications yet.
                    </p>
                  ) : (
                    notifications.map((item) => (
                      <div
                        key={item.id}
                        className={`notification-item ${
                          item.is_read ? '' : 'unread-notification'
                        }`}
                        onClick={() => {
                          if (!item.is_read) {
                            markNotificationRead(item.id)
                          }
                        }}
                      >
                        <h4>{item.title}</h4>

                        <p>{item.message}</p>

                        <small>
                          {new Date(item.created_at).toLocaleString('en-IN')}
                        </small>

                        {!item.is_read && (
                          <span className="unread-label">
                            New
                          </span>
                        )}
                      </div>
                    ))
                  )}

                </div>
              )}

            </div>
          )}

          <span className="user-role">
            {role === 'admin' ? 'Admin' : 'Citizen'}
          </span>

          <button onClick={handleLogout}>
            Logout
          </button>
        </div>
      </nav>

      <main className="dashboard">
        <section className="dashboard-heading">
          <div>
            <h1>Dashboard</h1>
            <p>
              Welcome! Manage and track civic complaints
              from one place.
            </p>
          </div>

          <button
            className="refresh-button"
            onClick={() => {
              fetchComplaints()
              fetchDepartments()

              if (role === 'admin') {
                fetchEscalationHistory()
              } else {
                fetchNotifications()
              }
            }}
          >
            Refresh Data
          </button>
        </section>

        {message && (
          <div className="success-message">{message}</div>
        )}

        {error && (
          <div className="error-message">{error}</div>
        )}

        {/* STATS */}

        <section className="stats-grid">
          <div className="stat-card">
            <h3>Total Complaints</h3>
            <h2>{totalComplaints}</h2>
          </div>

          <div className="stat-card">
            <h3>Open Complaints</h3>
            <h2>{pendingComplaints}</h2>
          </div>

          <div className="stat-card">
            <h3>Resolved</h3>
            <h2>{resolvedComplaints}</h2>
          </div>

          <div className="stat-card">
            <h3>High Priority</h3>
            <h2>{highPriorityComplaints}</h2>
          </div>

          {role === 'admin' && (
            <div className="stat-card escalated-stat">
              <h3>Escalated Complaints</h3>
              <h2>{escalatedComplaints}</h2>
            </div>
          )}
        </section>

        {/* COMPLAINT FORM */}

        {role !== 'admin' && (
          <section className="complaint-form-section">
            <h2>Report a Civic Issue</h2>
            <p>
              Submit details about the issue in your area.
            </p>

            <form
              className="complaint-form"
              onSubmit={handleComplaintSubmit}
            >
              <label>Complaint Title</label>
              <input
                type="text"
                placeholder="Example: Road damaged near market"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />

              <label>Complaint Description</label>
              <textarea
                placeholder="Describe the issue in detail..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows="4"
                required
              />

              <label>Ward / Area</label>
              <input
                type="text"
                placeholder="Enter your ward or area"
                value={ward}
                onChange={(e) => setWard(e.target.value)}
              />

              {/* PHOTO UPLOAD */}

              <label>Upload Complaint Photo (Optional)</label>

              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                disabled={formLoading}
              />

              <small>
                Upload an image of the civic issue. Maximum size: 5 MB.
              </small>

              {photoPreview && (
                <div className="photo-preview-container">
                  <p><strong>Photo Preview:</strong></p>

                  <img
                    src={photoPreview}
                    alt="Complaint preview"
                    className="photo-preview-image"
                  />

                  <button
                    type="button"
                    onClick={() => setPhotoFile(null)}
                    disabled={formLoading}
                    style={{
                      display: 'block',
                      marginTop: '8px',
                    }}
                  >
                    Remove Photo
                  </button>
                </div>
              )}

              <label>Select Complaint Location on Map</label>
              <p>
                Map par apni complaint ki location par click karein.
              </p>

              <MapContainer
                key="complaint-location-map"
                center={
                  latitude && longitude
                    ? [Number(latitude), Number(longitude)]
                    : [26.9124, 75.7873]
                }
                zoom={13}
                style={{
                  height: '300px',
                  width: '100%',
                  marginBottom: '15px',
                  borderRadius: '10px',
                  zIndex: 1,
                }}
              >
                <TileLayer
                  attribution='&copy; OpenStreetMap'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                <LocationPicker
                  latitude={latitude}
                  longitude={longitude}
                  onLocationSelect={(lat, lng) => {
                    setLatitude(lat)
                    setLongitude(lng)
                    setMessage('Location selected successfully!')
                    setError('')
                  }}
                />
              </MapContainer>

              <button
                type="button"
                className="location-button"
                onClick={getLocation}
              >
                Capture My Location
              </button>

              {latitude && longitude && (
                <p className="location-info">
                  Selected Location: {latitude}, {longitude}
                </p>
              )}

              <button
                type="submit"
                disabled={formLoading}
              >
                {formLoading
                  ? 'Uploading Photo and Submitting...'
                  : 'Submit Complaint'}
              </button>
            </form>
          </section>
        )}

        {/* ESCALATION HISTORY */}

        {role === 'admin' && (
          <section className="dashboard-section">
            <div className="section-heading">
              <h2>Escalation History</h2>
              <p>
                Track all complaints that crossed their SLA deadlines.
              </p>
            </div>

            <div className="escalation-history-list">
              {escalationHistory.length === 0 ? (
                <div className="empty-state">
                  <h3>No Escalation History</h3>
                  <p>
                    No complaints have been escalated yet.
                  </p>
                </div>
              ) : (
                escalationHistory.map((history) => {
                  const complaint = complaints.find(
                    (item) => item.id === history.complaint_id
                  )

                  return (
                    <div
                      className="escalation-history-card"
                      key={history.id}
                    >
                      <div className="complaint-card-header">
                        <h3>
                          {complaint?.title || 'Complaint'}
                        </h3>

                        <span className="escalated-badge">
                          ESCALATED
                        </span>
                      </div>

                      <p>
                        <strong>Complaint ID:</strong>{' '}
                        {history.complaint_id}
                      </p>

                      <p>
                        <strong>Reason:</strong>{' '}
                        {history.reason || 'Not available'}
                      </p>

                      <p>
                        <strong>Previous Status:</strong>{' '}
                        {history.previous_status || 'Not available'}
                      </p>

                      <p>
                        <strong>Escalated At:</strong>{' '}
                        {history.escalated_at
                          ? new Date(history.escalated_at).toLocaleString('en-IN')
                          : 'Not available'}
                      </p>
                    </div>
                  )
                })
              )}
            </div>
          </section>
        )}

        {/* HEATMAP */}

        <section className="dashboard-section">
          <div className="section-heading">
            <h2>Complaint Heatmap</h2>
            <p>
              Visual overview of reported civic issues.
            </p>
          </div>

          <ComplaintMap complaints={complaints} />
        </section>

        {/* HOTSPOT CHART */}

        <section className="dashboard-section">
          <div className="section-heading">
            <h2>Monthly Ward / Category Hotspots</h2>
            <p>
              Monthly complaint distribution by all 14 categories.
            </p>
          </div>

          <HotspotChart complaints={complaints} />
        </section>

        {/* COMPLAINT LIST */}

        <section className="dashboard-section">
          <div className="section-heading">
            <h2>
              {role === 'admin'
                ? 'All Complaints'
                : 'My Complaints'}
            </h2>

            <p>
              Search and filter complaints.
            </p>
          </div>

          <div className="complaint-filters">
            <input
              type="text"
              placeholder="Search complaints..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="All">All Categories</option>

              {CATEGORY_OPTIONS.map((category) => (
                <option
                  key={category.value}
                  value={category.value}
                >
                  {category.label}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Status</option>

              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
            >
              <option value="All">All Priorities</option>
              <option value="Emergency">Emergency</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>

            {role === 'admin' && (
              <select
                value={escalatedFilter}
                onChange={(e) => setEscalatedFilter(e.target.value)}
              >
                <option value="All">All Complaints</option>
                <option value="Escalated">Escalated Only</option>
                <option value="Not Escalated">Not Escalated</option>
              </select>
            )}
          </div>

          <div className="complaints-list">
            {filteredComplaints.length === 0 ? (
              <div className="empty-state">
                <h3>No Complaints Found</h3>
                <p>
                  No complaints match your current filters.
                </p>
              </div>
            ) : (
              filteredComplaints.map((item) => {
                const assignedDepartment = departments.find(
                  (department) =>
                    Number(department.id) === Number(item.department_id)
                )

                return (
                  <div
                    className={`complaint-card ${item.is_escalated ? 'escalated-card' : ''}`}
                    key={item.id}
                  >
                    <div className="complaint-card-header">
                      <h3>{item.title}</h3>

                      <div className="complaint-badges">
                        <span
                          className={`priority-badge ${(item.priority || 'Low').toLowerCase()}`}
                        >
                          {item.priority || 'Low'}
                        </span>

                        {item.is_escalated && (
                          <span className="escalated-badge">
                            ESCALATED
                          </span>
                        )}
                      </div>
                    </div>

                    <p>{item.description}</p>

                    {/* COMPLAINT PHOTO DISPLAY */}

                    {item.photo_url && (
                      <div className="complaint-photo-container">
                        <p><strong>Complaint Photo:</strong></p>

                        <a
                          href={item.photo_url}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <img
                            src={item.photo_url}
                            alt="Uploaded complaint"
                            loading="lazy"
                            className="complaint-photo"
                          />
                        </a>
                      </div>
                    )}

                    <div className="complaint-details">
                      <span>
                        Category: {getCategoryLabel(item.category)}
                      </span>

                      <span>
                        Ward: {item.ward || 'Not specified'}
                      </span>

                      <span>
                        Status: {item.status}
                      </span>
                    </div>

                    <p className="priority-reason">
                      Priority Reason: {item.priority_reason || 'Not available'}
                    </p>

                    <p className="complaint-date">
                      Reported:{' '}
                      {new Date(item.created_at).toLocaleString('en-IN')}
                    </p>

                    {item.status !== 'Resolved' && (
                      <p className="pending-duration">
                        Pending For: {getPendingDuration(item.created_at)}
                      </p>
                    )}

                    <p className="department-info">
                      Department:{' '}
                      {assignedDepartment
                        ? assignedDepartment.name
                        : 'Not Assigned'}
                    </p>

                    {item.duplicate_of && (
                      <span className="duplicate-label">
                        Possible Duplicate Complaint
                      </span>
                    )}

                    {role === 'admin' && (
                      <div className="admin-actions">
                        <label>Update Status:</label>

                        <select
                          value={item.status || 'Submitted'}
                          onChange={(e) =>
                            updateStatus(item.id, e.target.value)
                          }
                        >
                          {STATUS_OPTIONS.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>

                        <label>Assign Department:</label>

                        <select
                          value={item.department_id ?? ''}
                          onChange={(e) =>
                            assignDepartment(item.id, e.target.value)
                          }
                        >
                          <option value="">
                            Select Department
                          </option>

                          {departments.map((department) => (
                            <option
                              key={department.id}
                              value={department.id}
                            >
                              {department.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                )
              })
            )}
          </div>
        </section>
      </main>

      <footer className="app-footer">
        <p>
          CivicFix AI | Smart City Complaint Management System
        </p>
      </footer>
    </div>
  )
}

export default App
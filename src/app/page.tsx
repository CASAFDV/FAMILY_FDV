'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Checkbox } from '@/components/ui/checkbox'
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  LogOut, 
  Users, 
  GraduationCap, 
  AlertCircle,
  Loader2,
  ChevronDown,
  Calendar,
  Star,
  TrendingDown,
  Award,
  BookOpen,
  Target,
  Clock,
  Sparkles,
  Shield,
  Crown,
  Heart,
  Save,
  User,
  MessageSquare,
  Settings,
  Plus,
  Edit,
  Trash2,
  Home as HomeIcon,
  X,
  Check,
  Lock,
  Eye,
  EyeOff
} from 'lucide-react'

// Interfaces
interface Criteria {
  id: string
  code: string
  name: string
  icon: string
  order: number
  active: boolean
}

interface Family {
  id: string
  name: string
  color: string
  description: string | null
  studentsCount: number
  average: number
  students?: Student[]
}

interface Student {
  id: string
  studentId: string
  name: string
  email: string | null
  familyId: string | null
  family?: Family | null
  active: boolean
  average: number
  gradesByCriteria?: Record<string, { grade: number; comments: string | null }>
  generalComment?: { comment: string } | null
}

interface WeeklyGradeData {
  week: number
  year: number
  grades: Record<string, { grade: number; comments: string | null; criteriaName: string }>
  average: number
  comment: string | null
}

interface StudentDetail extends Student {
  weeklyData: WeeklyGradeData[]
}

interface Admin {
  id: string
  username: string
  name: string
  role: string
  active: boolean
  allowedCriteriaIds?: string[]
  allowedCriteriaNames?: string[]
}

interface LoggedUser {
  id: string
  username: string
  name: string
  role: string
  allowedCriteriaIds?: string[] | null
}

// Icon map
const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  calendar: Calendar,
  clock: Clock,
  sparkles: Sparkles,
  user: User,
  award: Award,
  heart: Heart,
  star: Star,
  target: Target,
  book: BookOpen
}

// Función auxiliar para formatear números de forma segura
function safeToFixed(value: number | undefined | null, decimals: number = 1): string {
  if (value === undefined || value === null || isNaN(value)) return '0.0'
  return value.toFixed(decimals)
}

// Función para obtener el color según la nota
function getGradeColor(grade: number): { bg: string; text: string; border: string; label: string } {
  if (grade === undefined || grade === null || isNaN(grade)) {
    return { 
      bg: 'bg-gradient-to-r from-slate-500 to-slate-400', 
      text: 'text-white', 
      border: 'border-slate-300',
      label: 'Sin datos' 
    }
  }
  if (grade >= 18) return { 
    bg: 'bg-gradient-to-r from-emerald-500 to-green-400', 
    text: 'text-white', 
    border: 'border-emerald-300',
    label: 'Excelente' 
  }
  if (grade >= 17) return { 
    bg: 'bg-gradient-to-r from-blue-500 to-cyan-400', 
    text: 'text-white', 
    border: 'border-blue-300',
    label: 'Muy Bueno' 
  }
  if (grade >= 13) return { 
    bg: 'bg-gradient-to-r from-amber-400 to-yellow-300', 
    text: 'text-amber-900', 
    border: 'border-amber-300',
    label: 'Bueno' 
  }
  return { 
    bg: 'bg-gradient-to-r from-red-500 to-rose-400', 
    text: 'text-white', 
    border: 'border-red-300',
    label: 'Necesita Mejorar' 
  }
}

// Componente Gauge Circular
function CircularGauge({ grade, size = 120 }: { grade: number | undefined | null; size?: number }) {
  const safeGrade = grade ?? 0
  const percentage = (safeGrade / 20) * 100
  const circumference = 2 * Math.PI * 45
  const strokeDashoffset = circumference - (percentage / 100) * circumference
  const colors = getGradeColor(safeGrade)
  
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg className="transform -rotate-90" width={size} height={size}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={45}
          stroke="rgba(255,255,255,0.2)"
          strokeWidth={10}
          fill="none"
        />
        <defs>
          <linearGradient id={`gauge-gradient-${safeGrade}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={safeGrade >= 18 ? '#10b981' : safeGrade >= 17 ? '#3b82f6' : safeGrade >= 13 ? '#f59e0b' : '#ef4444'} />
            <stop offset="100%" stopColor={safeGrade >= 18 ? '#34d399' : safeGrade >= 17 ? '#06b6d4' : safeGrade >= 13 ? '#fbbf24' : '#fb7185'} />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={45}
          stroke={`url(#gauge-gradient-${safeGrade})`}
          strokeWidth={10}
          fill="none"
          strokeLinecap="round"
          style={{
            strokeDasharray: circumference,
            strokeDashoffset,
            transition: 'stroke-dashoffset 0.5s ease'
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`text-2xl font-bold ${colors.text}`}>{safeToFixed(safeGrade)}</span>
        <span className="text-xs text-slate-400">/ 20</span>
      </div>
    </div>
  )
}

// Modal de Login
function LoginModal({ open, onOpenChange, onLogin }: { 
  open: boolean; 
  onOpenChange: (open: boolean) => void;
  onLogin: (user: LoggedUser) => void;
}) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      })

      const data = await response.json()

      if (data.success) {
        localStorage.setItem('fdv_admin', JSON.stringify(data.user))
        onLogin(data.user)
        onOpenChange(false)
        setUsername('')
        setPassword('')
      } else {
        setError(data.error || 'Error al iniciar sesión')
      }
    } catch {
      setError('Error de conexión')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="border-0" style={{
        background: 'linear-gradient(145deg, rgba(30,30,50,0.98), rgba(20,20,40,0.98))',
        backdropFilter: 'blur(10px)'
      }}>
        <DialogHeader>
          <DialogTitle className="text-white flex items-center gap-2">
            <Lock className="w-5 h-5 text-amber-400" />
            Acceso Administrador
          </DialogTitle>
          <DialogDescription className="text-slate-400">
            Ingresa tus credenciales para acceder al panel de administración
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="flex items-center gap-2 p-3 bg-red-500/20 border border-red-500/30 rounded-lg text-red-300 text-sm">
              <AlertCircle className="w-4 h-4" />
              {error}
            </div>
          )}
          <div className="space-y-2">
            <Label className="text-slate-300">Usuario</Label>
            <Input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="bg-white/5 border-white/10 text-white"
              placeholder="admin"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-slate-300">Contraseña</Label>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-white/5 border-white/10 text-white"
              placeholder="••••••"
            />
          </div>
          <Button 
            type="submit" 
            className="w-full"
            style={{
              background: 'linear-gradient(135deg, #ef4444, #f59e0b, #3b82f6)'
            }}
            disabled={loading}
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            Ingresar
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}

// Vista de detalle del estudiante (sin login)
function StudentView({ studentId, onBack }: { studentId: string; onBack: () => void }) {
  const [student, setStudent] = useState<StudentDetail | null>(null)
  const [criteria, setCriteria] = useState<Criteria[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedWeek, setSelectedWeek] = useState<WeeklyGradeData | null>(null)

  useEffect(() => {
    loadData()
  }, [studentId])

  useEffect(() => {
    if (student?.weeklyData && student.weeklyData.length > 0) {
      setSelectedWeek(student.weeklyData[0])
    }
  }, [student])

  const loadData = async () => {
    setLoading(true)
    try {
      const [studentRes, criteriaRes] = await Promise.all([
        fetch(`/api/students?studentId=${studentId}`),
        fetch('/api/criteria')
      ])
      
      const studentData = await studentRes.json()
      const criteriaData = await criteriaRes.json()

      if (studentData.success) {
        setStudent(studentData.student)
      }
      if (criteriaData.success) {
        setCriteria(criteriaData.criteria)
      }
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-amber-400" />
      </div>
    )
  }

  if (!student) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
        <p className="text-white">Estudiante no encontrado</p>
        <Button onClick={onBack} variant="outline" className="mt-4 border-white/20 text-white bg-slate-600/80 hover:bg-slate-500">
          Volver
        </Button>
      </div>
    )
  }

  // Encontrar criterio más bajo
  let lowestCriteria = null
  let lowestGrade = 20
  if (selectedWeek) {
    for (const c of criteria) {
      const gradeData = selectedWeek.grades[c.code]
      if (gradeData && gradeData.grade > 0 && gradeData.grade < lowestGrade) {
        lowestGrade = gradeData.grade
        lowestCriteria = c
      }
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button onClick={onBack} variant="outline" size="sm" className="border-white/20 text-white bg-slate-600/80 hover:bg-slate-500">
            <HomeIcon className="w-4 h-4 mr-2" />
            Volver
          </Button>
          <div>
            <h2 className="text-2xl font-bold text-white">{student.name}</h2>
            <p className="text-slate-400">{student.studentId} • {student.family?.name}</p>
          </div>
        </div>
        
        {/* Selector de semana */}
        {student.weeklyData.length > 0 && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="border-white/20 bg-white/5 text-white">
                <Calendar className="w-4 h-4 mr-2" />
                {selectedWeek ? `Semana ${selectedWeek.week}` : 'Seleccionar'}
                <ChevronDown className="w-4 h-4 ml-2" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="bg-slate-900 border-white/10">
              <DropdownMenuLabel className="text-white">Semanas</DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-white/10" />
              {student.weeklyData.map(week => (
                <DropdownMenuItem 
                  key={`${week.year}-${week.week}`}
                  onClick={() => setSelectedWeek(week)}
                  className={`text-slate-300 ${selectedWeek?.week === week.week ? 'bg-amber-500/20 text-amber-400' : ''}`}
                >
                  Semana {week.week} - Prom: {safeToFixed(week.average)}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      {selectedWeek && (
        <div className="space-y-6">
          {/* Promedio con Gauge */}
          <Card className="border-0" style={{
            background: 'linear-gradient(145deg, rgba(255,255,255,0.1), rgba(255,255,255,0.05))'
          }}>
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row items-center gap-6">
                <CircularGauge grade={selectedWeek.average} size={140} />
                <div className="flex-1 text-center md:text-left">
                  <h3 className="text-xl font-bold text-white mb-2">Tu Promedio Semanal</h3>
                  <p className="text-slate-400 mb-4">Semana {selectedWeek.week} del año {selectedWeek.year}</p>
                  <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${getGradeColor(selectedWeek.average).bg}`}>
                    <Star className="w-4 h-4" />
                    <span className={`font-semibold ${getGradeColor(selectedWeek.average).text}`}>
                      {getGradeColor(selectedWeek.average).label}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Criterio a mejorar */}
          {lowestCriteria && lowestGrade < 17 && (
            <Card className="border-0 border-l-4 border-l-amber-500" style={{
              background: 'linear-gradient(145deg, rgba(245, 158, 11, 0.1), rgba(245, 158, 11, 0.05))'
            }}>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-amber-500/20 flex items-center justify-center">
                    <Target className="w-5 h-5 text-amber-400" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-400">Criterio a Mejorar</p>
                    <p className="font-semibold text-white">{lowestCriteria.name}</p>
                    <p className="text-xs text-slate-500">Nota actual: {safeToFixed(lowestGrade)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Notas por criterio */}
          <Card className="border-0" style={{
            background: 'linear-gradient(145deg, rgba(255,255,255,0.1), rgba(255,255,255,0.05))'
          }}>
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-amber-400" />
                Detalle por Criterio
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {criteria.filter(c => c.active).map(c => {
                  const gradeData = selectedWeek.grades[c.code]
                  const grade = gradeData?.grade || 0
                  const colors = getGradeColor(grade)
                  const IconComponent = iconMap[c.icon] || Star
                  
                  return (
                    <Card key={c.id} className="border border-white/10 bg-white/5">
                      <CardContent className="p-4">
                        <div className="flex items-center gap-3 mb-3">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${colors.bg}`}>
                            <IconComponent className="w-5 h-5 text-white" />
                          </div>
                          <div className="flex-1">
                            <p className="font-medium text-white text-sm">{c.name}</p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between">
                          <CircularGauge grade={grade} size={60} />
                          <Badge className={`${colors.bg} ${colors.text}`}>
                            {colors.label}
                          </Badge>
                        </div>
                        {gradeData?.comments && (
                          <p className="text-xs text-slate-400 mt-2 italic">
                            "{gradeData.comments}"
                          </p>
                        )}
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          {/* Comentario general */}
          {selectedWeek.comment && (
            <Card className="border-0" style={{
              background: 'linear-gradient(145deg, rgba(255,255,255,0.1), rgba(255,255,255,0.05))'
            }}>
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2 text-base">
                  <MessageSquare className="w-4 h-4 text-amber-400" />
                  Comentario del Supervisor
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-300 italic">"{selectedWeek.comment}"</p>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {!selectedWeek && (
        <Card className="border-0" style={{
          background: 'linear-gradient(145deg, rgba(255,255,255,0.1), rgba(255,255,255,0.05))'
        }}>
          <CardContent className="p-8 text-center">
            <Calendar className="w-12 h-12 text-slate-400 mx-auto mb-4" />
            <p className="text-slate-400">No hay notas registradas todavía.</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

// Panel de Administración
function AdminPanel({ currentUser, onLogout }: { 
  currentUser: LoggedUser;
  onLogout: () => void;
}) {
  const isSuperAdmin = currentUser.role === 'super_admin'
  const [activeTab, setActiveTab] = useState('students')
  const [families, setFamilies] = useState<Family[]>([])
  const [students, setStudents] = useState<Student[]>([])
  const [criteria, setCriteria] = useState<Criteria[]>([])
  const [admins, setAdmins] = useState<Admin[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedWeek, setSelectedWeek] = useState(1)
  const [selectedYear, setSelectedYear] = useState(2026)
  const [showWeeksDropdown, setShowWeeksDropdown] = useState(false)
  
  // Estados para edición
  const [editingStudent, setEditingStudent] = useState<Student | null>(null)
  const [editingFamily, setEditingFamily] = useState<Family | null>(null)
  const [editingCriteria, setEditingCriteria] = useState<Criteria | null>(null)
  const [editingGrades, setEditingGrades] = useState<Student | null>(null)
  const [editingAdmin, setEditingAdmin] = useState<Admin | null>(null)
  const [gradesForm, setGradesForm] = useState<Record<string, { grade: string; comments: string }>>({})
  const [generalComment, setGeneralComment] = useState('')
  const [saving, setSaving] = useState(false)

  // Filtrar criterios según permisos del usuario
  const visibleCriteria = isSuperAdmin 
    ? criteria.filter(c => c.active)
    : criteria.filter(c => c.active && currentUser.allowedCriteriaIds?.includes(c.id))

  useEffect(() => {
    loadData()
  }, [selectedWeek, selectedYear])

  const loadData = async () => {
    setLoading(true)
    try {
      const [familiesRes, studentsRes, criteriaRes, adminsRes] = await Promise.all([
        fetch(`/api/families?week=${selectedWeek}&year=${selectedYear}`),
        fetch(`/api/students?week=${selectedWeek}&year=${selectedYear}`),
        fetch('/api/criteria'),
        isSuperAdmin ? fetch('/api/admins') : null
      ])
      
      const familiesData = await familiesRes.json()
      const studentsData = await studentsRes.json()
      const criteriaData = await criteriaRes.json()

      if (familiesData.success) setFamilies(familiesData.families)
      if (studentsData.success) setStudents(studentsData.students)
      if (criteriaData.success) setCriteria(criteriaData.criteria)
      
      if (isSuperAdmin && adminsRes) {
        const adminsData = await adminsRes.json()
        if (adminsData.success) setAdmins(adminsData.admins)
      }
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  // Guardar notas
  const handleSaveGrades = async () => {
    if (!editingGrades) return
    setSaving(true)

    try {
      const grades: Record<string, { grade: number; comments: string }> = {}
      for (const [criteriaId, data] of Object.entries(gradesForm)) {
        if (data.grade) {
          // Solo guardar criterios permitidos
          if (isSuperAdmin || currentUser.allowedCriteriaIds?.includes(criteriaId)) {
            grades[criteriaId] = {
              grade: parseFloat(data.grade),
              comments: data.comments
            }
          }
        }
      }

      await fetch('/api/grades', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: editingGrades.id,
          week: selectedWeek,
          year: selectedYear,
          grades
        })
      })

      if (generalComment) {
        await fetch('/api/comments', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            studentId: editingGrades.id,
            week: selectedWeek,
            year: selectedYear,
            comment: generalComment
          })
        })
      }

      loadData()
      setEditingGrades(null)
      alert('Notas guardadas correctamente')
    } catch (error) {
      console.error('Error saving grades:', error)
      alert('Error al guardar')
    } finally {
      setSaving(false)
    }
  }

  // CRUD Familias
  const handleSaveFamily = async (data: { name: string; color: string; description: string }) => {
    try {
      if (editingFamily?.id) {
        await fetch('/api/families', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: editingFamily.id, ...data })
        })
      } else {
        await fetch('/api/families', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        })
      }
      loadData()
      setEditingFamily(null)
    } catch (error) {
      console.error('Error saving family:', error)
    }
  }

  const handleDeleteFamily = async (id: string) => {
    if (!confirm('¿Eliminar esta familia?')) return
    try {
      await fetch(`/api/families?id=${id}`, { method: 'DELETE' })
      loadData()
    } catch (error) {
      console.error('Error deleting family:', error)
    }
  }

  // CRUD Estudiantes
  const handleSaveStudent = async (data: { studentId: string; name: string; email: string; familyId: string }) => {
    try {
      if (editingStudent?.id) {
        await fetch('/api/students', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: editingStudent.id, ...data })
        })
      } else {
        await fetch('/api/students', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        })
      }
      loadData()
      setEditingStudent(null)
    } catch (error) {
      console.error('Error saving student:', error)
    }
  }

  const handleDeleteStudent = async (id: string) => {
    if (!confirm('¿Eliminar este estudiante?')) return
    try {
      await fetch(`/api/students?id=${id}`, { method: 'DELETE' })
      loadData()
    } catch (error) {
      console.error('Error deleting student:', error)
    }
  }

  // CRUD Criterios
  const handleSaveCriteria = async (data: { code: string; name: string; icon: string; description: string }) => {
    try {
      if (editingCriteria?.id) {
        await fetch('/api/criteria', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: editingCriteria.id, ...data })
        })
      } else {
        await fetch('/api/criteria', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        })
      }
      loadData()
      setEditingCriteria(null)
    } catch (error) {
      console.error('Error saving criteria:', error)
    }
  }

  const handleDeleteCriteria = async (id: string) => {
    if (!confirm('¿Eliminar este criterio?')) return
    try {
      await fetch(`/api/criteria?id=${id}`, { method: 'DELETE' })
      loadData()
    } catch (error) {
      console.error('Error deleting criteria:', error)
    }
  }

  // CRUD Administradores
  const handleSaveAdmin = async (data: { username: string; password: string; name: string; allowedCriteriaIds: string[] }) => {
    try {
      if (editingAdmin?.id) {
        await fetch('/api/admins', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: editingAdmin.id, ...data })
        })
      } else {
        await fetch('/api/admins', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        })
      }
      loadData()
      setEditingAdmin(null)
    } catch (error) {
      console.error('Error saving admin:', error)
    }
  }

  const handleDeleteAdmin = async (id: string) => {
    if (!confirm('¿Eliminar este administrador?')) return
    try {
      await fetch(`/api/admins?id=${id}`, { method: 'DELETE' })
      loadData()
    } catch (error) {
      console.error('Error deleting admin:', error)
    }
  }

  const openGradesEditor = (student: Student) => {
    setEditingGrades(student)
    const form: Record<string, { grade: string; comments: string }> = {}
    // Solo mostrar criterios permitidos
    for (const c of visibleCriteria) {
      const gradeData = student.gradesByCriteria?.[c.code]
      form[c.id] = {
        grade: gradeData?.grade?.toString() || '',
        comments: gradeData?.comments || ''
      }
    }
    setGradesForm(form)
    setGeneralComment(student.generalComment?.comment || '')
  }

  const handleSelectWeek = (week: number, year: number) => {
    setSelectedWeek(week)
    setSelectedYear(year)
    setShowWeeksDropdown(false)
  }

  // Obtener el nombre del mes actual
  const getCurrentMonthName = () => {
    const monthData = MONTHS_DATA.find(m => m.weeks.includes(selectedWeek))
    return monthData ? `${monthData.month} ${monthData.year}` : 'Abril 2026'
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-amber-400" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header Admin */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Crown className="w-6 h-6 text-amber-400" />
          <h2 className="text-xl font-bold text-white">Panel de Administración</h2>
        </div>
        <div className="flex items-center gap-4">
          <DropdownMenu open={showWeeksDropdown} onOpenChange={setShowWeeksDropdown}>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="border-white/20 bg-white/5 text-white">
                <Calendar className="w-4 h-4 mr-2" />
                {getCurrentMonthName()} - Semana {selectedWeek}
                <ChevronDown className="w-4 h-4 ml-2" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="max-h-80 overflow-y-auto bg-slate-900 border-white/10 w-72">
              {MONTHS_DATA.map(monthData => (
                <div key={`admin-${monthData.month}-${monthData.year}`}>
                  <DropdownMenuLabel className="text-amber-400 font-bold text-sm px-2 py-1">
                    {monthData.month} {monthData.year}
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-white/10" />
                  <div className="grid grid-cols-1 gap-1 p-2">
                    {monthData.weeks.map((week, idx) => {
                      const sundayDate = monthData.sundays[idx]
                      return (
                        <Button
                          key={week}
                          size="sm"
                          variant={selectedWeek === week ? "default" : "outline"}
                          className={`w-full h-8 text-xs justify-between ${selectedWeek === week 
                            ? 'bg-amber-500 text-black font-bold' 
                            : 'border-white/20 text-slate-300 hover:bg-white/10'}`}
                          onClick={() => handleSelectWeek(week, monthData.year)}
                        >
                          <span>Semana {week}</span>
                          <span className={`text-xs ${selectedWeek === week ? 'text-black/70' : 'text-slate-500'}`}>
                            Dom {sundayDate} {monthData.month.substring(0,3).toLowerCase()}
                          </span>
                        </Button>
                      )
                    })}
                  </div>
                </div>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="outline" onClick={onLogout} className="border-white/20 text-white bg-slate-600/80 hover:bg-slate-500">
            <LogOut className="w-4 h-4 mr-2" />
            Salir
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="bg-white/5 border border-white/10">
          <TabsTrigger value="students" className="data-[state=active]:bg-amber-500/20 data-[state=active]:text-amber-400">
            <Users className="w-4 h-4 mr-2" />
            Estudiantes
          </TabsTrigger>
          {isSuperAdmin && (
            <>
              <TabsTrigger value="families" className="data-[state=active]:bg-amber-500/20 data-[state=active]:text-amber-400">
                <HomeIcon className="w-4 h-4 mr-2" />
                Familias
              </TabsTrigger>
              <TabsTrigger value="criteria" className="data-[state=active]:bg-amber-500/20 data-[state=active]:text-amber-400">
                <Target className="w-4 h-4 mr-2" />
                Criterios ({criteria.length}/12)
              </TabsTrigger>
              <TabsTrigger value="admins" className="data-[state=active]:bg-amber-500/20 data-[state=active]:text-amber-400">
                <Shield className="w-4 h-4 mr-2" />
                Administradores
              </TabsTrigger>
            </>
          )}
        </TabsList>

        {/* Tab Estudiantes */}
        <TabsContent value="students" className="space-y-4">
          {editingGrades ? (
            <Card className="border-0" style={{
              background: 'linear-gradient(145deg, rgba(255,255,255,0.1), rgba(255,255,255,0.05))'
            }}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-white">
                    Editar Notas - {editingGrades.name}
                  </CardTitle>
                  <Button variant="outline" onClick={() => setEditingGrades(null)} className="border-white/20 text-white bg-slate-600/80 hover:bg-slate-500">
                    <X className="w-4 h-4 mr-2" />
                    Cancelar
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {!isSuperAdmin && visibleCriteria.length === 0 && (
                  <div className="text-center py-8 text-amber-400">
                    <AlertCircle className="w-8 h-8 mx-auto mb-2" />
                    <p>No tienes criterios asignados.</p>
                    <p className="text-sm text-slate-400">Contacta al super administrador.</p>
                  </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {visibleCriteria.map(c => (
                    <Card key={c.id} className="border border-white/10 bg-white/5">
                      <CardHeader className="py-3">
                        <CardTitle className="text-sm text-white">{c.name}</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-2">
                        <div>
                          <Label className="text-xs text-slate-400">Nota (0-20)</Label>
                          <Input
                            type="number"
                            min="0"
                            max="20"
                            step="0.1"
                            value={gradesForm[c.id]?.grade || ''}
                            onChange={(e) => setGradesForm({
                              ...gradesForm,
                              [c.id]: { ...gradesForm[c.id], grade: e.target.value }
                            })}
                            className="bg-white/5 border-white/10 text-white"
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-slate-400">Comentario</Label>
                          <Input
                            value={gradesForm[c.id]?.comments || ''}
                            onChange={(e) => setGradesForm({
                              ...gradesForm,
                              [c.id]: { ...gradesForm[c.id], comments: e.target.value }
                            })}
                            className="bg-white/5 border-white/10 text-white"
                          />
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
                <div>
                  <Label className="text-white">Comentario General</Label>
                  <Textarea
                    value={generalComment}
                    onChange={(e) => setGeneralComment(e.target.value)}
                    className="bg-white/5 border-white/10 text-white min-h-24"
                  />
                </div>
                <Button 
                  onClick={handleSaveGrades}
                  disabled={saving}
                  className="w-full"
                  style={{ background: 'linear-gradient(135deg, #ef4444, #f59e0b, #3b82f6)' }}
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                  Guardar Notas
                </Button>
              </CardContent>
            </Card>
          ) : editingStudent ? (
            <StudentForm 
              student={editingStudent}
              families={families}
              onSave={handleSaveStudent}
              onCancel={() => setEditingStudent(null)}
            />
          ) : (
            <>
              <div className="flex justify-end">
                <Button 
                  onClick={() => setEditingStudent({ id: '', studentId: '', name: '', email: '', familyId: '', active: true, average: 0 })}
                  className="bg-gradient-to-r from-amber-500 to-yellow-400 text-black"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Nuevo Estudiante
                </Button>
              </div>
              <Card className="border-0" style={{
                background: 'linear-gradient(145deg, rgba(255,255,255,0.1), rgba(255,255,255,0.05))'
              }}>
                <CardContent className="p-0">
                  <ScrollArea className="h-[400px]">
                    <table className="w-full">
                      <thead className="sticky top-0 bg-slate-800/90 backdrop-blur">
                        <tr className="border-b border-white/10">
                          <th className="text-left p-4 text-slate-300">ID</th>
                          <th className="text-left p-4 text-slate-300">Nombre</th>
                          <th className="text-left p-4 text-slate-300">Familia</th>
                          <th className="text-center p-4 text-slate-300">Promedio</th>
                          <th className="text-center p-4 text-slate-300">Acciones</th>
                        </tr>
                      </thead>
                      <tbody>
                        {students.map(s => (
                          <tr key={s.id} className="border-b border-white/5 hover:bg-white/5">
                            <td className="p-4 text-slate-300 font-mono">{s.studentId}</td>
                            <td className="p-4 text-white font-medium">{s.name}</td>
                            <td className="p-4">
                              <Badge style={{ backgroundColor: s.family?.color || '#666' }}>
                                {s.family?.name || 'Sin familia'}
                              </Badge>
                            </td>
                            <td className="p-4 text-center">
                              <span className={`px-3 py-1 rounded-full text-sm font-bold ${getGradeColor(s.average).bg} ${getGradeColor(s.average).text}`}>
                                {safeToFixed(s.average)}
                              </span>
                            </td>
                            <td className="p-4">
                              <div className="flex justify-center gap-2">
                                <Button size="sm" onClick={() => openGradesEditor(s)} className="bg-blue-500 hover:bg-blue-600">
                                  <Edit className="w-3 h-3" />
                                </Button>
                                <Button size="sm" onClick={() => setEditingStudent(s)} className="bg-amber-500 hover:bg-amber-600 text-black">
                                  <Settings className="w-3 h-3" />
                                </Button>
                                <Button size="sm" variant="destructive" onClick={() => handleDeleteStudent(s.id)}>
                                  <Trash2 className="w-3 h-3" />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </ScrollArea>
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>

        {/* Tab Familias */}
        <TabsContent value="families" className="space-y-4">
          {editingFamily ? (
            <FamilyForm 
              family={editingFamily}
              onSave={handleSaveFamily}
              onCancel={() => setEditingFamily(null)}
            />
          ) : (
            <>
              <div className="flex justify-end">
                <Button 
                  onClick={() => setEditingFamily({ id: '', name: '', color: '#3b82f6', description: '', studentsCount: 0, average: 0 })}
                  className="bg-gradient-to-r from-amber-500 to-yellow-400 text-black"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Nueva Familia
                </Button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {families.map(f => (
                  <Card key={f.id} className="border-0" style={{
                    background: 'linear-gradient(145deg, rgba(255,255,255,0.1), rgba(255,255,255,0.05))'
                  }}>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg" style={{ backgroundColor: f.color }} />
                          <div>
                            <CardTitle className="text-white">{f.name}</CardTitle>
                            <p className="text-xs text-slate-400">{f.studentsCount} estudiantes</p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" onClick={() => setEditingFamily(f)} className="border-white/20 text-white bg-slate-600/80 hover:bg-slate-500">
                            <Edit className="w-3 h-3" />
                          </Button>
                          <Button size="sm" variant="destructive" onClick={() => handleDeleteFamily(f.id)}>
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="text-center">
                        <p className="text-2xl font-bold text-white">{safeToFixed(f.average)}</p>
                        <p className="text-xs text-slate-400">Promedio Semanal</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </>
          )}
        </TabsContent>

        {/* Tab Criterios */}
        <TabsContent value="criteria" className="space-y-4">
          {editingCriteria ? (
            <CriteriaForm 
              criteria={editingCriteria}
              onSave={handleSaveCriteria}
              onCancel={() => setEditingCriteria(null)}
            />
          ) : (
            <>
              {criteria.length < 12 && (
                <div className="flex justify-end">
                  <Button 
                    onClick={() => setEditingCriteria({ id: '', code: '', name: '', icon: 'star', order: criteria.length + 1, active: true })}
                    className="bg-gradient-to-r from-amber-500 to-yellow-400 text-black"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Nuevo Criterio
                  </Button>
                </div>
              )}
              <Card className="border-0" style={{
                background: 'linear-gradient(145deg, rgba(255,255,255,0.1), rgba(255,255,255,0.05))'
              }}>
                <CardContent className="p-0">
                  <table className="w-full">
                    <thead className="border-b border-white/10">
                      <tr>
                        <th className="text-left p-4 text-slate-300">Orden</th>
                        <th className="text-left p-4 text-slate-300">Nombre</th>
                        <th className="text-left p-4 text-slate-300">Código</th>
                        <th className="text-center p-4 text-slate-300">Estado</th>
                        <th className="text-center p-4 text-slate-300">Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {criteria.map(c => (
                        <tr key={c.id} className="border-b border-white/5 hover:bg-white/5">
                          <td className="p-4 text-slate-300">{c.order}</td>
                          <td className="p-4 text-white font-medium">{c.name}</td>
                          <td className="p-4 text-slate-400 font-mono">{c.code}</td>
                          <td className="p-4 text-center">
                            <Badge className={c.active ? 'bg-green-500' : 'bg-red-500'}>
                              {c.active ? 'Activo' : 'Inactivo'}
                            </Badge>
                          </td>
                          <td className="p-4">
                            <div className="flex justify-center gap-2">
                              <Button size="sm" variant="outline" onClick={() => setEditingCriteria(c)} className="border-white/20 text-white bg-slate-600/80 hover:bg-slate-500">
                                <Edit className="w-3 h-3" />
                              </Button>
                              <Button size="sm" variant="destructive" onClick={() => handleDeleteCriteria(c.id)}>
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>

        {/* Tab Administradores */}
        <TabsContent value="admins" className="space-y-4">
          {editingAdmin ? (
            <AdminForm 
              admin={editingAdmin}
              criteria={criteria}
              onSave={handleSaveAdmin}
              onCancel={() => setEditingAdmin(null)}
            />
          ) : (
            <>
              <div className="flex justify-end">
                <Button 
                  onClick={() => setEditingAdmin({ id: '', username: '', name: '', role: 'admin', active: true, allowedCriteriaIds: [] })}
                  className="bg-gradient-to-r from-amber-500 to-yellow-400 text-black"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Nuevo Administrador
                </Button>
              </div>
              <Card className="border-0" style={{
                background: 'linear-gradient(145deg, rgba(255,255,255,0.1), rgba(255,255,255,0.05))'
              }}>
                <CardContent className="p-0">
                  <table className="w-full">
                    <thead className="border-b border-white/10">
                      <tr>
                        <th className="text-left p-4 text-slate-300">Usuario</th>
                        <th className="text-left p-4 text-slate-300">Nombre</th>
                        <th className="text-left p-4 text-slate-300">Criterios Asignados</th>
                        <th className="text-center p-4 text-slate-300">Estado</th>
                        <th className="text-center p-4 text-slate-300">Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {admins.map(a => (
                        <tr key={a.id} className="border-b border-white/5 hover:bg-white/5">
                          <td className="p-4 text-slate-300 font-mono">{a.username}</td>
                          <td className="p-4 text-white font-medium">{a.name}</td>
                          <td className="p-4">
                            <div className="flex flex-wrap gap-1">
                              {a.allowedCriteriaNames && a.allowedCriteriaNames.length > 0 
                                ? a.allowedCriteriaNames.map(name => (
                                  <Badge key={name} className="bg-blue-500/20 text-blue-300 text-xs">
                                    {name}
                                  </Badge>
                                ))
                                : <span className="text-slate-500 text-sm">Sin criterios</span>
                              }
                            </div>
                          </td>
                          <td className="p-4 text-center">
                            <Badge className={a.active ? 'bg-green-500' : 'bg-red-500'}>
                              {a.active ? 'Activo' : 'Inactivo'}
                            </Badge>
                          </td>
                          <td className="p-4">
                            <div className="flex justify-center gap-2">
                              <Button size="sm" variant="outline" onClick={() => setEditingAdmin(a)} className="border-white/20 text-white bg-slate-600/80 hover:bg-slate-500">
                                <Edit className="w-3 h-3" />
                              </Button>
                              <Button size="sm" variant="destructive" onClick={() => handleDeleteAdmin(a.id)}>
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}

// Formularios
function StudentForm({ student, families, onSave, onCancel }: {
  student: Student;
  families: Family[];
  onSave: (data: { studentId: string; name: string; email: string; familyId: string }) => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState({
    studentId: student.studentId,
    name: student.name,
    email: student.email || '',
    familyId: student.familyId || ''
  })

  return (
    <Card className="border-0" style={{
      background: 'linear-gradient(145deg, rgba(255,255,255,0.1), rgba(255,255,255,0.05))'
    }}>
      <CardHeader>
        <CardTitle className="text-white">
          {student.id ? 'Editar Estudiante' : 'Nuevo Estudiante'}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-slate-300">ID de Estudiante</Label>
            <Input
              value={form.studentId}
              onChange={(e) => setForm({ ...form, studentId: e.target.value })}
              className="bg-white/5 border-white/10 text-white"
              placeholder="FDV-0001"
            />
          </div>
          <div>
            <Label className="text-slate-300">Nombre</Label>
            <Input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="bg-white/5 border-white/10 text-white"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-slate-300">Email</Label>
            <Input
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="bg-white/5 border-white/10 text-white"
            />
          </div>
          <div>
            <Label className="text-slate-300">Familia</Label>
            <Select value={form.familyId} onValueChange={(v) => setForm({ ...form, familyId: v })}>
              <SelectTrigger className="bg-white/5 border-white/10 text-white">
                <SelectValue placeholder="Seleccionar familia" />
              </SelectTrigger>
              <SelectContent className="bg-slate-900 border-white/10">
                {families.map(f => (
                  <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="flex gap-4">
          <Button onClick={onCancel} variant="outline" className="flex-1 border-white/20 text-white bg-slate-600/80 hover:bg-slate-500">
            Cancelar
          </Button>
          <Button onClick={() => onSave(form)} className="flex-1" style={{ background: 'linear-gradient(135deg, #ef4444, #f59e0b, #3b82f6)' }}>
            <Check className="w-4 h-4 mr-2" />
            Guardar
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

function FamilyForm({ family, onSave, onCancel }: {
  family: Family;
  onSave: (data: { name: string; color: string; description: string }) => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState({
    name: family.name,
    color: family.color,
    description: family.description || ''
  })

  return (
    <Card className="border-0" style={{
      background: 'linear-gradient(145deg, rgba(255,255,255,0.1), rgba(255,255,255,0.05))'
    }}>
      <CardHeader>
        <CardTitle className="text-white">
          {family.id ? 'Editar Familia' : 'Nueva Familia'}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-slate-300">Nombre</Label>
            <Input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="bg-white/5 border-white/10 text-white"
            />
          </div>
          <div>
            <Label className="text-slate-300">Color</Label>
            <Input
              type="color"
              value={form.color}
              onChange={(e) => setForm({ ...form, color: e.target.value })}
              className="bg-white/5 border-white/10 h-10"
            />
          </div>
        </div>
        <div>
          <Label className="text-slate-300">Descripción</Label>
          <Input
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="bg-white/5 border-white/10 text-white"
          />
        </div>
        <div className="flex gap-4">
          <Button onClick={onCancel} variant="outline" className="flex-1 border-white/20 text-white bg-slate-600/80 hover:bg-slate-500">
            Cancelar
          </Button>
          <Button onClick={() => onSave(form)} className="flex-1" style={{ background: 'linear-gradient(135deg, #ef4444, #f59e0b, #3b82f6)' }}>
            <Check className="w-4 h-4 mr-2" />
            Guardar
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

function CriteriaForm({ criteria, onSave, onCancel }: {
  criteria: Criteria;
  onSave: (data: { code: string; name: string; icon: string; description: string }) => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState({
    code: criteria.code,
    name: criteria.name,
    icon: criteria.icon,
    description: criteria.description || ''
  })

  const icons = ['star', 'calendar', 'clock', 'sparkles', 'user', 'award', 'heart', 'target', 'book']

  return (
    <Card className="border-0" style={{
      background: 'linear-gradient(145deg, rgba(255,255,255,0.1), rgba(255,255,255,0.05))'
    }}>
      <CardHeader>
        <CardTitle className="text-white">
          {criteria.id ? 'Editar Criterio' : 'Nuevo Criterio'}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-slate-300">Código (sin espacios)</Label>
            <Input
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value.toLowerCase().replace(/\s+/g, '_') })}
              className="bg-white/5 border-white/10 text-white font-mono"
            />
          </div>
          <div>
            <Label className="text-slate-300">Nombre</Label>
            <Input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="bg-white/5 border-white/10 text-white"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-slate-300">Icono</Label>
            <Select value={form.icon} onValueChange={(v) => setForm({ ...form, icon: v })}>
              <SelectTrigger className="bg-white/5 border-white/10 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-slate-900 border-white/10">
                {icons.map(i => {
                  const IconComponent = iconMap[i] || Star
                  return (
                    <SelectItem key={i} value={i}>
                      <div className="flex items-center gap-2">
                        <IconComponent className="w-4 h-4" />
                        {i}
                      </div>
                    </SelectItem>
                  )
                })}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-slate-300">Descripción</Label>
            <Input
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="bg-white/5 border-white/10 text-white"
            />
          </div>
        </div>
        <div className="flex gap-4">
          <Button onClick={onCancel} variant="outline" className="flex-1 border-white/20 text-white bg-slate-600/80 hover:bg-slate-500">
            Cancelar
          </Button>
          <Button onClick={() => onSave(form)} className="flex-1" style={{ background: 'linear-gradient(135deg, #ef4444, #f59e0b, #3b82f6)' }}>
            <Check className="w-4 h-4 mr-2" />
            Guardar
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

// Formulario de Administrador
function AdminForm({ admin, criteria, onSave, onCancel }: {
  admin: Admin;
  criteria: Criteria[];
  onSave: (data: { username: string; password: string; name: string; allowedCriteriaIds: string[] }) => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState({
    username: admin.username || '',
    password: '',
    name: admin.name || '',
    allowedCriteriaIds: admin.allowedCriteriaIds || []
  })
  const [showPassword, setShowPassword] = useState(false)

  const handleCriteriaToggle = (criteriaId: string) => {
    setForm(prev => ({
      ...prev,
      allowedCriteriaIds: prev.allowedCriteriaIds.includes(criteriaId)
        ? prev.allowedCriteriaIds.filter(id => id !== criteriaId)
        : [...prev.allowedCriteriaIds, criteriaId]
    }))
  }

  const handleSubmit = () => {
    onSave(form)
  }

  return (
    <Card className="border-0" style={{
      background: 'linear-gradient(145deg, rgba(255,255,255,0.1), rgba(255,255,255,0.05))'
    }}>
      <CardHeader>
        <CardTitle className="text-white">
          {admin.id ? 'Editar Administrador' : 'Nuevo Administrador'}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-slate-300">Usuario</Label>
            <Input
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              className="bg-white/5 border-white/10 text-white"
              placeholder="admin_nuevo"
            />
          </div>
          <div>
            <Label className="text-slate-300">
              Contraseña {admin.id && '(dejar vacío para mantener)'}
            </Label>
            <div className="relative">
              <Input
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="bg-white/5 border-white/10 text-white pr-10"
                placeholder="••••••"
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-0 top-0 h-full px-3"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff className="w-4 h-4 text-slate-400" /> : <Eye className="w-4 h-4 text-slate-400" />}
              </Button>
            </div>
          </div>
        </div>
        <div>
          <Label className="text-slate-300">Nombre Completo</Label>
          <Input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="bg-white/5 border-white/10 text-white"
            placeholder="Nombre del administrador"
          />
        </div>
        <div>
          <Label className="text-slate-300 mb-2 block">Criterios que puede editar</Label>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 p-4 bg-white/5 rounded-lg border border-white/10">
            {criteria.filter(c => c.active).map(c => (
              <label 
                key={c.id} 
                className="flex items-center gap-2 cursor-pointer hover:bg-white/5 p-2 rounded"
              >
                <Checkbox
                  checked={form.allowedCriteriaIds.includes(c.id)}
                  onCheckedChange={() => handleCriteriaToggle(c.id)}
                />
                <span className="text-white text-sm">{c.name}</span>
              </label>
            ))}
          </div>
        </div>
        <div className="flex gap-4">
          <Button onClick={onCancel} variant="outline" className="flex-1 border-white/20 text-white bg-slate-600/80 hover:bg-slate-500">
            Cancelar
          </Button>
          <Button onClick={handleSubmit} className="flex-1" style={{ background: 'linear-gradient(135deg, #ef4444, #f59e0b, #3b82f6)' }}>
            <Check className="w-4 h-4 mr-2" />
            Guardar
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

// Estructura de meses y semanas desde abril 2026 hasta marzo 2027
// Las semanas se cuentan por los domingos de cada mes
const MONTHS_DATA = [
  { month: 'Abril', year: 2026, weeks: [1, 2, 3, 4], sundays: [5, 12, 19, 26] },
  { month: 'Mayo', year: 2026, weeks: [5, 6, 7, 8, 9], sundays: [3, 10, 17, 24, 31] },
  { month: 'Junio', year: 2026, weeks: [10, 11, 12, 13], sundays: [7, 14, 21, 28] },
  { month: 'Julio', year: 2026, weeks: [14, 15, 16, 17], sundays: [5, 12, 19, 26] },
  { month: 'Agosto', year: 2026, weeks: [18, 19, 20, 21, 22], sundays: [2, 9, 16, 23, 30] },
  { month: 'Septiembre', year: 2026, weeks: [23, 24, 25, 26], sundays: [6, 13, 20, 27] },
  { month: 'Octubre', year: 2026, weeks: [27, 28, 29, 30], sundays: [4, 11, 18, 25] },
  { month: 'Noviembre', year: 2026, weeks: [31, 32, 33, 34, 35], sundays: [1, 8, 15, 22, 29] },
  { month: 'Diciembre', year: 2026, weeks: [36, 37, 38, 39], sundays: [6, 13, 20, 27] },
  { month: 'Enero', year: 2027, weeks: [40, 41, 42, 43, 44], sundays: [3, 10, 17, 24, 31] },
  { month: 'Febrero', year: 2027, weeks: [45, 46, 47, 48], sundays: [7, 14, 21, 28] },
  { month: 'Marzo', year: 2027, weeks: [49, 50, 51, 52], sundays: [7, 14, 21, 28] },
]

// Vista principal de familias
function FamiliesView({ onSelectStudent, onOpenAdmin }: { 
  onSelectStudent: (id: string) => void;
  onOpenAdmin: () => void;
}) {
  const [families, setFamilies] = useState<Family[]>([])
  const [expandedFamily, setExpandedFamily] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedWeek, setSelectedWeek] = useState(1)
  const [selectedYear, setSelectedYear] = useState(2026)
  const [selectedMonth, setSelectedMonth] = useState('Abril')
  const [loginOpen, setLoginOpen] = useState(false)
  const [showWeeksDropdown, setShowWeeksDropdown] = useState(false)

  useEffect(() => {
    loadFamilies()
  }, [selectedWeek, selectedYear])

  const loadFamilies = async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/families?week=${selectedWeek}&year=${selectedYear}`)
      const data = await response.json()
      
      if (data.success) {
        setFamilies(data.families)
      }
    } catch (error) {
      console.error('Error loading families:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadFamilyStudents = async (familyId: string) => {
    try {
      const response = await fetch(`/api/students?familyId=${familyId}&week=${selectedWeek}&year=${selectedYear}`)
      const data = await response.json()
      
      if (data.success) {
        setFamilies(families.map(f => 
          f.id === familyId 
            ? { ...f, students: data.students }
            : f
        ))
      }
    } catch (error) {
      console.error('Error loading students:', error)
    }
  }

  const toggleFamily = (familyId: string) => {
    if (expandedFamily === familyId) {
      setExpandedFamily(null)
    } else {
      setExpandedFamily(familyId)
      loadFamilyStudents(familyId)
    }
  }

  const handleSelectWeek = (week: number, month: string, year: number) => {
    setSelectedWeek(week)
    setSelectedMonth(month)
    setSelectedYear(year)
    setShowWeeksDropdown(false)
  }

  // Familias ordenadas por promedio (Top)
  const sortedFamilies = [...families].sort((a, b) => (b.average || 0) - (a.average || 0))

  // Obtener el nombre del mes actual
  const getCurrentMonthName = () => {
    const monthData = MONTHS_DATA.find(m => m.weeks.includes(selectedWeek))
    return monthData ? `${monthData.month} ${monthData.year}` : 'Abril 2026'
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-amber-400" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Login Modal */}
      <LoginModal open={loginOpen} onOpenChange={setLoginOpen} onLogin={onOpenAdmin} />

      {/* Header con selector de mes/semana y botón admin */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <DropdownMenu open={showWeeksDropdown} onOpenChange={setShowWeeksDropdown}>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="border-white/20 bg-white/5 text-white">
                <Calendar className="w-4 h-4 mr-2" />
                {getCurrentMonthName()} - Semana {selectedWeek}
                <ChevronDown className="w-4 h-4 ml-2" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="max-h-80 overflow-y-auto bg-slate-900 border-white/10 w-72">
              {MONTHS_DATA.map(monthData => (
                <div key={`${monthData.month}-${monthData.year}`}>
                  <DropdownMenuLabel className="text-amber-400 font-bold text-sm px-2 py-1">
                    {monthData.month} {monthData.year}
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-white/10" />
                  <div className="grid grid-cols-1 gap-1 p-2">
                    {monthData.weeks.map((week, idx) => {
                      const sundayDate = monthData.sundays[idx]
                      return (
                        <Button
                          key={week}
                          size="sm"
                          variant={selectedWeek === week ? "default" : "outline"}
                          className={`w-full h-8 text-xs justify-between ${selectedWeek === week 
                            ? 'bg-amber-500 text-black font-bold' 
                            : 'border-white/20 text-slate-300 hover:bg-white/10'}`}
                          onClick={() => handleSelectWeek(week, monthData.month, monthData.year)}
                        >
                          <span>Semana {week}</span>
                          <span className={`text-xs ${selectedWeek === week ? 'text-black/70' : 'text-slate-500'}`}>
                            Dom {sundayDate} {monthData.month.substring(0,3).toLowerCase()}
                          </span>
                        </Button>
                      )
                    })}
                  </div>
                </div>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Botón de admin */}
        <Button 
          variant="ghost" 
          size="icon"
          onClick={() => setLoginOpen(true)}
          className="text-slate-400 hover:text-white"
        >
          <Lock className="w-5 h-5" />
        </Button>
      </div>

      {/* TOP de Familias */}
      {families.length > 0 && (
        <Card className="border-0" style={{
          background: 'linear-gradient(145deg, rgba(245, 158, 11, 0.15), rgba(239, 68, 68, 0.1))'
        }}>
          <CardHeader className="pb-2">
            <CardTitle className="text-white flex items-center gap-2 text-base">
              <Crown className="w-5 h-5 text-amber-400" />
              TOP FAMILIAS - Semana {selectedWeek}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              {sortedFamilies.map((family, index) => {
                const colors = getGradeColor(family.average || 0)
                const medalColor = index === 0 ? 'text-yellow-400' : index === 1 ? 'text-slate-300' : index === 2 ? 'text-amber-600' : 'text-slate-500'
                return (
                  <div 
                    key={family.id}
                    className="flex items-center gap-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors cursor-pointer"
                    onClick={() => toggleFamily(family.id)}
                  >
                    <div className={`text-2xl font-bold ${medalColor}`}>
                      {index < 3 ? (
                        <div className="flex items-center justify-center w-8 h-8">
                          {index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉'}
                        </div>
                      ) : (
                        <span className="text-sm text-slate-400">#{index + 1}</span>
                      )}
                    </div>
                    <div 
                      className="w-3 h-10 rounded-full"
                      style={{ backgroundColor: family.color }}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-white text-sm truncate">{family.name}</p>
                      <p className="text-xs text-slate-400">{family.studentsCount} integrantes</p>
                    </div>
                    <div className="text-right">
                      <p className={`text-lg font-bold ${colors.text}`}>{safeToFixed(family.average)}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Lista de familias */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <Users className="w-5 h-5 text-amber-400" />
          Listado de Familias
        </h3>
        {families.map(family => (
          <Card 
            key={family.id} 
            className="border-0 cursor-pointer transition-all hover:scale-[1.01]"
            style={{
              background: `linear-gradient(145deg, ${family.color}20, ${family.color}10)`,
              borderLeft: `4px solid ${family.color}`
            }}
            onClick={() => toggleFamily(family.id)}
          >
            <CardHeader className="py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div 
                    className="w-12 h-12 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: family.color }}
                  >
                    <Users className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-white text-lg">{family.name}</CardTitle>
                    <p className="text-sm text-slate-400">{family.studentsCount} integrantes</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-2xl font-bold text-white">{safeToFixed(family.average)}</p>
                    <p className="text-xs text-slate-400">Promedio Semanal</p>
                  </div>
                  <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform ${expandedFamily === family.id ? 'rotate-180' : ''}`} />
                </div>
              </div>
            </CardHeader>

            {/* Estudiantes expandidos */}
            {expandedFamily === family.id && family.students && (
              <CardContent className="pt-0">
                <div className="border-t border-white/10 pt-4 space-y-2">
                  {family.students.filter(s => s.active).map(student => {
                    const colors = getGradeColor(student.average)
                    return (
                      <div 
                        key={student.id}
                        className="flex items-center justify-between p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors cursor-pointer"
                        onClick={(e) => {
                          e.stopPropagation()
                          onSelectStudent(student.id)
                        }}
                      >
                        <div className="flex items-center gap-3">
                          <Avatar className="w-8 h-8">
                            <AvatarFallback style={{ backgroundColor: family.color }}>
                              {student.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium text-white">{student.name}</p>
                            <p className="text-xs text-slate-400">{student.studentId}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className={`px-3 py-1 rounded-full text-sm font-bold ${colors.bg} ${colors.text}`}>
                            {safeToFixed(student.average)}
                          </span>
                          <Badge className={`${colors.bg} ${colors.text}`}>
                            {colors.label}
                          </Badge>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            )}
          </Card>
        ))}
      </div>
    </div>
  )
}

// Componente Principal
export default function Home() {
  const [view, setView] = useState<'families' | 'student' | 'admin'>('families')
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null)
  const [currentUser, setCurrentUser] = useState<LoggedUser | null>(null)

  useEffect(() => {
    const storedUser = localStorage.getItem('fdv_admin')
    if (storedUser) {
      try {
        const user = JSON.parse(storedUser)
        setCurrentUser(user)
      } catch {
        localStorage.removeItem('fdv_admin')
      }
    }
  }, [])

  const handleSelectStudent = (id: string) => {
    setSelectedStudentId(id)
    setView('student')
  }

  const handleOpenAdmin = (user: LoggedUser) => {
    setCurrentUser(user)
    setView('admin')
  }

  const handleLogout = () => {
    localStorage.removeItem('fdv_admin')
    setCurrentUser(null)
    setView('families')
  }

  return (
    <div className="min-h-screen" style={{
      background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)'
    }}>
      {/* Efectos de fondo */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-red-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      <div className="relative z-10">
        {/* Header principal */}
        <header className="border-b border-white/10 sticky top-0 z-10" style={{
          background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.1), rgba(245, 158, 11, 0.1), rgba(59, 130, 246, 0.1))',
          backdropFilter: 'blur(10px)'
        }}>
          <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              {view !== 'families' && (
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setView('families')}
                  className="text-slate-400 hover:text-white"
                >
                  <HomeIcon className="w-4 h-4 mr-2" />
                  Inicio
                </Button>
              )}
              <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{
                background: 'linear-gradient(135deg, #ef4444, #f59e0b, #3b82f6)',
                boxShadow: '0 0 20px rgba(239, 68, 68, 0.3)'
              }}>
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="font-bold text-xl bg-gradient-to-r from-red-400 via-amber-400 to-blue-400 bg-clip-text text-transparent">
                  FAMILIAS CASA FDV
                </h1>
                <p className="text-xs text-slate-400">Sistema de Evaluación Semanal</p>
              </div>
            </div>
            
            {currentUser && view !== 'admin' && (
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setView('admin')}
                className="border-amber-500/50 text-amber-400 hover:bg-amber-500/10"
              >
                <Settings className="w-4 h-4 mr-2" />
                {currentUser.role === 'super_admin' ? 'Super Admin' : 'Admin'}
              </Button>
            )}
          </div>
        </header>

        {/* Contenido principal */}
        <main className="max-w-6xl mx-auto px-4 py-6">
          {view === 'families' && (
            <FamiliesView 
              onSelectStudent={handleSelectStudent}
              onOpenAdmin={handleOpenAdmin}
            />
          )}
          {view === 'student' && selectedStudentId && (
            <StudentView 
              studentId={selectedStudentId}
              onBack={() => setView('families')}
            />
          )}
          {view === 'admin' && currentUser && (
            <AdminPanel currentUser={currentUser} onLogout={handleLogout} />
          )}
        </main>
      </div>
    </div>
  )
}

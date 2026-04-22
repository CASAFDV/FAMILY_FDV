import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

// Datos de ejemplo
const firstNames = [
  'María', 'José', 'Carlos', 'Ana', 'Luis', 'Carmen', 'Pedro', 'Laura',
  'Miguel', 'Rosa', 'Juan', 'Patricia', 'Diego', 'Sofia', 'Andrés',
  'Isabella', 'Fernando', 'Valentina', 'Ricardo', 'Camila', 'Javier',
  'Daniela', 'Alejandro', 'Natalia', 'Eduardo', 'Paula', 'Roberto',
  'Lucía', 'Gabriel', 'Adriana', 'Daniel', 'Verónica', 'Sergio'
]

const lastNames = [
  'García', 'Rodríguez', 'Martínez', 'López', 'González', 'Hernández',
  'Pérez', 'Sánchez', 'Ramírez', 'Torres', 'Flores', 'Rivera', 'Gómez',
  'Díaz', 'Cruz', 'Morales', 'Reyes', 'Ortiz', 'Jiménez', 'Castro'
]

const familyColors = [
  '#ef4444', // Rojo
  '#f59e0b', // Amarillo
  '#3b82f6', // Azul
  '#10b981', // Verde
  '#8b5cf6', // Púrpura
  '#ec4899', // Rosa
  '#06b6d4', // Cyan
]

const defaultCriteria = [
  { code: 'asistencia', name: 'Asistencia', icon: 'calendar', description: 'Asistencia a clases y actividades' },
  { code: 'puntualidad', name: 'Puntualidad', icon: 'clock', description: 'Llegar a tiempo a todas las actividades' },
  { code: 'mayordomia', name: 'Mayordomía', icon: 'sparkles', description: 'Cuidado de recursos y responsabilidades' },
  { code: 'presentacion1', name: 'Presentación I', icon: 'user', description: 'Presentación personal y uniforme' },
  { code: 'presentacion2', name: 'Presentación II', icon: 'award', description: 'Presentación de trabajos y tareas' },
  { code: 'conducta', name: 'Conducta', icon: 'heart', description: 'Comportamiento y actitud' },
  { code: 'consagracion', name: 'Consagración', icon: 'star', description: 'Dedicación y compromiso espiritual' }
]

function getRandomElement<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function getRandomGrade(): number {
  return Math.round((Math.random() * 14 + 6) * 10) / 10 // Entre 6 y 20
}

export async function GET() {
  try {
    // Verificar si ya hay datos
    const existingUsers = await db.user.count()
    
    if (existingUsers > 0) {
      return NextResponse.json({
        success: false,
        message: 'La base de datos ya tiene datos.',
        stats: { users: existingUsers }
      })
    }

    // Crear usuario administrador
    await db.user.create({
      data: {
        username: 'DANFD',
        password: 'djfdv1996',
        name: 'Administrador Principal',
        role: 'super_admin'
      }
    })

    // Crear familias
    const familyNames = ['Casa Alpha', 'Casa Beta', 'Casa Gamma', 'Casa Delta', 'Casa Omega']
    const familiesData = familyNames.map((name, i) => ({
      name,
      color: familyColors[i % familyColors.length],
      description: `Familia ${name}`
    }))

    await db.family.createMany({ data: familiesData })
    const families = await db.family.findMany()

    // Crear criterios
    await db.criteria.createMany({ 
      data: defaultCriteria.map((c, i) => ({ ...c, order: i + 1 }))
    })
    const criteria = await db.criteria.findMany()

    // Crear 50 estudiantes
    const currentYear = new Date().getFullYear()
    const studentsData = []
    
    for (let i = 1; i <= 50; i++) {
      const firstName = getRandomElement(firstNames)
      const lastName = getRandomElement(lastNames)
      const family = getRandomElement(families)
      
      studentsData.push({
        studentId: `FDV-${String(i).padStart(4, '0')}`,
        name: `${firstName} ${lastName}`,
        email: `estudiante${i}@fdv.edu`,
        familyId: family.id
      })
    }

    await db.student.createMany({ data: studentsData })
    const students = await db.student.findMany()

    // Crear notas para 4 semanas
    const gradesData: {
      studentId: string;
      criteriaId: string;
      week: number;
      year: number;
      grade: number;
    }[] = []
    
    for (const student of students) {
      for (let week = 1; week <= 4; week++) {
        for (const c of criteria) {
          gradesData.push({
            studentId: student.id,
            criteriaId: c.id,
            week,
            year: currentYear,
            grade: getRandomGrade()
          })
        }
      }
    }

    // Insertar notas en lotes
    for (let i = 0; i < gradesData.length; i += 100) {
      const batch = gradesData.slice(i, i + 100)
      await db.weeklyGrade.createMany({ data: batch })
    }

    return NextResponse.json({
      success: true,
      message: 'Base de datos poblada exitosamente',
      stats: {
        admin: 1,
        families: families.length,
        criteria: criteria.length,
        students: students.length,
        grades: gradesData.length
      },
      credentials: {
        admin: { username: 'admin', password: 'admin123' }
      }
    })
  } catch (error) {
    console.error('Error al poblar la base de datos:', error)
    return NextResponse.json(
      { error: 'Error al poblar la base de datos', details: String(error) },
      { status: 500 }
    )
  }
}

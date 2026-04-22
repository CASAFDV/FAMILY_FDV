import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  // Crear Super Administrador
  const superAdmin = await prisma.user.upsert({
    where: { username: 'superadmin' },
    update: {},
    create: {
      username: 'superadmin',
      password: 'super123',
      name: 'Super Administrador',
      role: 'super_admin',
      active: true
    }
  })

  console.log('Super Admin creado:', superAdmin)

  // Crear Administradores
  const admins = [
    { username: 'admin1', password: 'admin123', name: 'Administrador 1' },
    { username: 'admin2', password: 'admin123', name: 'Administrador 2' },
    { username: 'admin3', password: 'admin123', name: 'Administrador 3' },
    { username: 'admin4', password: 'admin123', name: 'Administrador 4' },
  ]

  for (const admin of admins) {
    const created = await prisma.user.upsert({
      where: { username: admin.username },
      update: {},
      create: {
        username: admin.username,
        password: admin.password,
        name: admin.name,
        role: 'admin',
        active: true
      }
    })
    console.log('Admin creado:', created)
  }

  // Crear Criterios de Evaluación
  const criteriaData = [
    { code: 'asistencia', name: 'Asistencia', icon: 'calendar', order: 1 },
    { code: 'puntualidad', name: 'Puntualidad', icon: 'clock', order: 2 },
    { code: 'mayordomia', name: 'Mayordomía', icon: 'sparkles', order: 3 },
    { code: 'presentacion1', name: 'Presentación I', icon: 'user', order: 4 },
    { code: 'presentacion2', name: 'Presentación II', icon: 'award', order: 5 },
    { code: 'conducta', name: 'Conducta', icon: 'heart', order: 6 },
    { code: 'consagracion', name: 'Consagración', icon: 'star', order: 7 },
  ]

  for (const c of criteriaData) {
    const criteria = await prisma.criteria.upsert({
      where: { code: c.code },
      update: {},
      create: c
    })
    console.log('Criterio creado:', criteria)
  }

  // Crear Familias
  const families = [
    { name: 'Familia Alpha', color: '#ef4444', description: 'Primera familia' },
    { name: 'Familia Beta', color: '#f59e0b', description: 'Segunda familia' },
    { name: 'Familia Gamma', color: '#3b82f6', description: 'Tercera familia' },
    { name: 'Familia Delta', color: '#10b981', description: 'Cuarta familia' },
    { name: 'Familia Epsilon', color: '#8b5cf6', description: 'Quinta familia' },
  ]

  for (const f of families) {
    const family = await prisma.family.upsert({
      where: { name: f.name },
      update: {},
      create: f
    })
    console.log('Familia creada:', family)
  }

  // Crear Estudiantes de ejemplo
  const allFamilies = await prisma.family.findMany()
  const allCriteria = await prisma.criteria.findMany()

  const firstNames = ['Juan', 'María', 'Carlos', 'Ana', 'Pedro', 'Laura', 'Miguel', 'Sofía', 'José', 'Carmen', 'Luis', 'Rosa', 'Diego', 'Patricia', 'Andrés', 'Lucía', 'Fernando', 'Elena', 'Ricardo', 'Isabel']
  const lastNames = ['García', 'López', 'Martínez', 'Rodríguez', 'González', 'Hernández', 'Pérez', 'Sánchez', 'Ramírez', 'Torres']

  let studentCount = 0
  for (const family of allFamilies) {
    // 10 estudiantes por familia
    for (let i = 0; i < 10; i++) {
      const firstName = firstNames[Math.floor(Math.random() * firstNames.length)]
      const lastName = lastNames[Math.floor(Math.random() * lastNames.length)]
      studentCount++
      const studentId = `FDV-${String(studentCount).padStart(4, '0')}`

      await prisma.student.create({
        data: {
          studentId,
          name: `${firstName} ${lastName}`,
          email: `${studentId.toLowerCase()}@fdv.edu`,
          familyId: family.id,
          active: true
        }
      })
    }
  }

  console.log(`${studentCount} estudiantes creados`)

  // Crear notas de ejemplo para la semana 1 del 2026
  const students = await prisma.student.findMany()
  for (const student of students.slice(0, 20)) { // Solo para los primeros 20
    for (const criteria of allCriteria) {
      const grade = Math.round((Math.random() * 10 + 10) * 10) / 10 // Nota entre 10 y 20
      await prisma.weeklyGrade.create({
        data: {
          studentId: student.id,
          criteriaId: criteria.id,
          week: 1,
          year: 2026,
          grade
        }
      })
    }
  }

  console.log('Notas de ejemplo creadas para semana 1')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })

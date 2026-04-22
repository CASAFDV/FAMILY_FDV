import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET - Obtener todas las familias con estadísticas
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const week = searchParams.get('week')
    const year = searchParams.get('year')

    const families = await db.family.findMany({
      include: {
        students: {
          include: {
            weeklyGrades: week && year ? {
              where: {
                week: parseInt(week),
                year: parseInt(year)
              },
              include: {
                criteria: true
              }
            } : {
              include: {
                criteria: true
              }
            }
          }
        }
      },
      orderBy: {
        name: 'asc'
      }
    })

    // Calcular estadísticas por familia
    const familiesWithStats = families.map(family => {
      const students = family.students.filter(s => s.active)
      let totalGrades = 0
      let gradeCount = 0

      for (const student of students) {
        for (const grade of student.weeklyGrades) {
          totalGrades += grade.grade
          gradeCount++
        }
      }

      const average = gradeCount > 0 ? totalGrades / gradeCount : 0

      return {
        ...family,
        studentsCount: students.length,
        average: Math.round(average * 100) / 100
      }
    })

    return NextResponse.json({
      success: true,
      families: familiesWithStats
    })
  } catch (error) {
    console.error('Error al obtener familias:', error)
    return NextResponse.json(
      { error: 'Error al obtener familias' },
      { status: 500 }
    )
  }
}

// POST - Crear nueva familia
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, color, description } = body

    if (!name) {
      return NextResponse.json(
        { error: 'El nombre es requerido' },
        { status: 400 }
      )
    }

    const family = await db.family.create({
      data: {
        name,
        color: color || '#3b82f6',
        description
      }
    })

    return NextResponse.json({
      success: true,
      family
    })
  } catch (error: unknown) {
    console.error('Error al crear familia:', error)
    if (String(error).includes('Unique constraint')) {
      return NextResponse.json(
        { error: 'Ya existe una familia con ese nombre' },
        { status: 400 }
      )
    }
    return NextResponse.json(
      { error: 'Error al crear familia' },
      { status: 500 }
    )
  }
}

// PUT - Actualizar familia
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, name, color, description } = body

    if (!id) {
      return NextResponse.json(
        { error: 'ID es requerido' },
        { status: 400 }
      )
    }

    const family = await db.family.update({
      where: { id },
      data: {
        name,
        color,
        description
      }
    })

    return NextResponse.json({
      success: true,
      family
    })
  } catch (error) {
    console.error('Error al actualizar familia:', error)
    return NextResponse.json(
      { error: 'Error al actualizar familia' },
      { status: 500 }
    )
  }
}

// DELETE - Eliminar familia
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { error: 'ID es requerido' },
        { status: 400 }
      )
    }

    // Verificar si hay estudiantes en la familia
    const studentsCount = await db.student.count({
      where: { familyId: id }
    })

    if (studentsCount > 0) {
      return NextResponse.json(
        { error: 'No se puede eliminar la familia porque tiene estudiantes asignados' },
        { status: 400 }
      )
    }

    await db.family.delete({
      where: { id }
    })

    return NextResponse.json({
      success: true,
      message: 'Familia eliminada correctamente'
    })
  } catch (error) {
    console.error('Error al eliminar familia:', error)
    return NextResponse.json(
      { error: 'Error al eliminar familia' },
      { status: 500 }
    )
  }
}

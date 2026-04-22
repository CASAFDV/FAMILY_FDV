import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET - Obtener estudiantes
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const familyId = searchParams.get('familyId')
    const studentId = searchParams.get('studentId')
    const week = searchParams.get('week')
    const year = searchParams.get('year')

    // Si se solicita un estudiante específico
    if (studentId) {
      const student = await db.student.findUnique({
        where: { id: studentId },
        include: {
          family: true,
          weeklyGrades: {
            include: {
              criteria: true
            },
            orderBy: [
              { year: 'desc' },
              { week: 'desc' }
            ]
          },
          comments: {
            orderBy: [
              { year: 'desc' },
              { week: 'desc' }
            ]
          }
        }
      })

      if (!student) {
        return NextResponse.json(
          { error: 'Estudiante no encontrado' },
          { status: 404 }
        )
      }

      // Agrupar notas por semana
      const weeklyData: Record<string, {
        week: number;
        year: number;
        grades: Record<string, { grade: number; comments: string | null; criteriaName: string }>;
        average: number;
        comment: string | null;
      }> = {}

      for (const grade of student.weeklyGrades) {
        const key = `${grade.year}-${grade.week}`
        if (!weeklyData[key]) {
          weeklyData[key] = {
            week: grade.week,
            year: grade.year,
            grades: {},
            average: 0,
            comment: null
          }
        }
        weeklyData[key].grades[grade.criteria.code] = {
          grade: grade.grade,
          comments: grade.comments,
          criteriaName: grade.criteria.name
        }
      }

      // Calcular promedios y agregar comentarios
      for (const key of Object.keys(weeklyData)) {
        const data = weeklyData[key]
        const gradeValues = Object.values(data.grades).map(g => g.grade)
        data.average = gradeValues.length > 0
          ? Math.round((gradeValues.reduce((a, b) => a + b, 0) / gradeValues.length) * 100) / 100
          : 0
        
        const weekComment = student.comments.find(c => c.week === data.week && c.year === data.year)
        data.comment = weekComment?.comment || null
      }

      // Convertir a array ordenado
      const weeklyArray = Object.values(weeklyData).sort((a, b) => {
        if (a.year !== b.year) return b.year - a.year
        return b.week - a.week
      })

      return NextResponse.json({
        success: true,
        student: {
          ...student,
          weeklyData: weeklyArray
        }
      })
    }

    // Obtener lista de estudiantes
    const whereClause: { familyId?: string; active?: boolean } = {}
    if (familyId) whereClause.familyId = familyId

    const students = await db.student.findMany({
      where: whereClause,
      include: {
        family: true,
        weeklyGrades: week && year ? {
          where: {
            week: parseInt(week),
            year: parseInt(year)
          },
          include: {
            criteria: true
          }
        } : undefined,
        comments: week && year ? {
          where: {
            week: parseInt(week),
            year: parseInt(year)
          }
        } : undefined
      },
      orderBy: {
        name: 'asc'
      }
    })

    // Calcular promedios
    const studentsWithGrades = students.map(student => {
      const grades = student.weeklyGrades || []
      
      const average = grades.length > 0
        ? grades.reduce((sum, g) => sum + g.grade, 0) / grades.length
        : 0

      // Crear objeto de notas por criterio
      const gradesByCriteria: Record<string, { grade: number; comments: string | null }> = {}
      for (const grade of grades) {
        gradesByCriteria[grade.criteria.code] = {
          grade: grade.grade,
          comments: grade.comments
        }
      }

      const generalComment = student.comments?.length > 0 ? student.comments[0] : null

      return {
        ...student,
        average: Math.round(average * 100) / 100,
        gradesByCriteria,
        generalComment
      }
    })

    return NextResponse.json({
      success: true,
      students: studentsWithGrades
    })
  } catch (error) {
    console.error('Error al obtener estudiantes:', error)
    return NextResponse.json(
      { error: 'Error al obtener estudiantes' },
      { status: 500 }
    )
  }
}

// POST - Crear nuevo estudiante
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { studentId, name, email, familyId } = body

    if (!studentId || !name) {
      return NextResponse.json(
        { error: 'ID de estudiante y nombre son requeridos' },
        { status: 400 }
      )
    }

    const student = await db.student.create({
      data: {
        studentId,
        name,
        email,
        familyId
      },
      include: {
        family: true
      }
    })

    return NextResponse.json({
      success: true,
      student
    })
  } catch (error: unknown) {
    console.error('Error al crear estudiante:', error)
    if (String(error).includes('Unique constraint')) {
      return NextResponse.json(
        { error: 'Ya existe un estudiante con ese ID' },
        { status: 400 }
      )
    }
    return NextResponse.json(
      { error: 'Error al crear estudiante' },
      { status: 500 }
    )
  }
}

// PUT - Actualizar estudiante
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, studentId, name, email, familyId, active } = body

    if (!id) {
      return NextResponse.json(
        { error: 'ID es requerido' },
        { status: 400 }
      )
    }

    const student = await db.student.update({
      where: { id },
      data: {
        studentId,
        name,
        email,
        familyId,
        active
      },
      include: {
        family: true
      }
    })

    return NextResponse.json({
      success: true,
      student
    })
  } catch (error) {
    console.error('Error al actualizar estudiante:', error)
    return NextResponse.json(
      { error: 'Error al actualizar estudiante' },
      { status: 500 }
    )
  }
}

// DELETE - Eliminar estudiante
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

    // Eliminar notas y comentarios primero
    await db.weeklyGrade.deleteMany({
      where: { studentId: id }
    })

    await db.comment.deleteMany({
      where: { studentId: id }
    })

    await db.student.delete({
      where: { id }
    })

    return NextResponse.json({
      success: true,
      message: 'Estudiante eliminado correctamente'
    })
  } catch (error) {
    console.error('Error al eliminar estudiante:', error)
    return NextResponse.json(
      { error: 'Error al eliminar estudiante' },
      { status: 500 }
    )
  }
}

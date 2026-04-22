import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// Crear o actualizar comentario general
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { studentId, week, year, comment, authorId } = body

    if (!studentId || !week || !year) {
      return NextResponse.json(
        { error: 'Faltan datos requeridos' },
        { status: 400 }
      )
    }

    const result = await db.comment.upsert({
      where: {
        studentId_week_year: {
          studentId,
          week: parseInt(week),
          year: parseInt(year)
        }
      },
      update: {
        comment,
        authorId
      },
      create: {
        studentId,
        week: parseInt(week),
        year: parseInt(year),
        comment,
        authorId
      }
    })

    return NextResponse.json({
      success: true,
      message: 'Comentario guardado correctamente',
      comment: result
    })
  } catch (error) {
    console.error('Error al guardar comentario:', error)
    return NextResponse.json(
      { error: 'Error al guardar comentario' },
      { status: 500 }
    )
  }
}

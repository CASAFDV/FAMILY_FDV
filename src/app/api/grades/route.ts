import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// Crear o actualizar notas semanales
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { studentId, week, year, grades, authorId } = body

    // Validar datos requeridos
    if (!studentId || !week || !year || !grades) {
      return NextResponse.json(
        { error: 'Faltan datos requeridos' },
        { status: 400 }
      )
    }

    // Crear/actualizar cada nota
    const results = []
    for (const [criteriaId, gradeData] of Object.entries(grades) as [string, { grade: number; comments?: string }][]) {
      if (gradeData.grade !== undefined && gradeData.grade !== null) {
        // Verificar si ya existe
        const existing = await db.weeklyGrade.findFirst({
          where: {
            studentId,
            week: parseInt(week),
            year: parseInt(year),
            criteriaId
          }
        })

        let result
        if (existing) {
          result = await db.weeklyGrade.update({
            where: { id: existing.id },
            data: {
              grade: parseFloat(String(gradeData.grade)),
              comments: gradeData.comments || null
            }
          })
        } else {
          result = await db.weeklyGrade.create({
            data: {
              studentId,
              week: parseInt(week),
              year: parseInt(year),
              criteriaId,
              grade: parseFloat(String(gradeData.grade)),
              comments: gradeData.comments || null
            }
          })
        }
        results.push(result)
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Notas guardadas correctamente',
      count: results.length
    })
  } catch (error) {
    console.error('Error al guardar notas:', error)
    return NextResponse.json(
      { error: 'Error al guardar notas' },
      { status: 500 }
    )
  }
}

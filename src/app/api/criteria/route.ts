import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

const MAX_CRITERIA = 12

// GET - Obtener todos los criterios
export async function GET() {
  try {
    const criteria = await db.criteria.findMany({
      orderBy: {
        order: 'asc'
      }
    })

    return NextResponse.json({
      success: true,
      criteria,
      maxAllowed: MAX_CRITERIA,
      canAddMore: criteria.length < MAX_CRITERIA
    })
  } catch (error) {
    console.error('Error al obtener criterios:', error)
    return NextResponse.json(
      { error: 'Error al obtener criterios' },
      { status: 500 }
    )
  }
}

// POST - Crear nuevo criterio
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { code, name, description, icon } = body

    if (!code || !name) {
      return NextResponse.json(
        { error: 'Código y nombre son requeridos' },
        { status: 400 }
      )
    }

    // Verificar límite
    const count = await db.criteria.count()
    if (count >= MAX_CRITERIA) {
      return NextResponse.json(
        { error: `Máximo ${MAX_CRITERIA} criterios permitidos` },
        { status: 400 }
      )
    }

    const criteria = await db.criteria.create({
      data: {
        code: code.toLowerCase().replace(/\s+/g, '_'),
        name,
        description,
        icon: icon || 'star',
        order: count + 1
      }
    })

    return NextResponse.json({
      success: true,
      criteria
    })
  } catch (error: unknown) {
    console.error('Error al crear criterio:', error)
    if (String(error).includes('Unique constraint')) {
      return NextResponse.json(
        { error: 'Ya existe un criterio con ese código' },
        { status: 400 }
      )
    }
    return NextResponse.json(
      { error: 'Error al crear criterio' },
      { status: 500 }
    )
  }
}

// PUT - Actualizar criterio
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, code, name, description, icon, order, active } = body

    if (!id) {
      return NextResponse.json(
        { error: 'ID es requerido' },
        { status: 400 }
      )
    }

    const criteria = await db.criteria.update({
      where: { id },
      data: {
        code,
        name,
        description,
        icon,
        order,
        active
      }
    })

    return NextResponse.json({
      success: true,
      criteria
    })
  } catch (error) {
    console.error('Error al actualizar criterio:', error)
    return NextResponse.json(
      { error: 'Error al actualizar criterio' },
      { status: 500 }
    )
  }
}

// DELETE - Eliminar criterio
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

    // Verificar si hay notas con este criterio
    const gradesCount = await db.weeklyGrade.count({
      where: { criteriaId: id }
    })

    if (gradesCount > 0) {
      return NextResponse.json(
        { error: 'No se puede eliminar el criterio porque tiene notas asociadas' },
        { status: 400 }
      )
    }

    await db.criteria.delete({
      where: { id }
    })

    return NextResponse.json({
      success: true,
      message: 'Criterio eliminado correctamente'
    })
  } catch (error) {
    console.error('Error al eliminar criterio:', error)
    return NextResponse.json(
      { error: 'Error al eliminar criterio' },
      { status: 500 }
    )
  }
}

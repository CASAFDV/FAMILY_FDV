import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET - Obtener administradores
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const adminId = searchParams.get('adminId')

    // Si se solicita un admin específico con sus criterios permitidos
    if (adminId) {
      const admin = await db.user.findUnique({
        where: { id: adminId },
        include: {
          allowedCriteria: {
            include: {
              criteria: true
            }
          }
        }
      })

      if (!admin) {
        return NextResponse.json(
          { error: 'Administrador no encontrado' },
          { status: 404 }
        )
      }

      return NextResponse.json({
        success: true,
        admin: {
          ...admin,
          allowedCriteriaIds: admin.allowedCriteria.map(ac => ac.criteriaId)
        }
      })
    }

    // Obtener todos los administradores
    const admins = await db.user.findMany({
      where: {
        role: 'admin'
      },
      include: {
        allowedCriteria: {
          include: {
            criteria: true
          }
        }
      },
      orderBy: {
        name: 'asc'
      }
    })

    const adminsWithCriteria = admins.map(admin => ({
      ...admin,
      allowedCriteriaIds: admin.allowedCriteria.map(ac => ac.criteriaId),
      allowedCriteriaNames: admin.allowedCriteria.map(ac => ac.criteria.name)
    }))

    return NextResponse.json({
      success: true,
      admins: adminsWithCriteria
    })
  } catch (error) {
    console.error('Error al obtener administradores:', error)
    return NextResponse.json(
      { error: 'Error al obtener administradores' },
      { status: 500 }
    )
  }
}

// POST - Crear nuevo administrador
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { username, password, name, allowedCriteriaIds } = body

    if (!username || !password || !name) {
      return NextResponse.json(
        { error: 'Usuario, contraseña y nombre son requeridos' },
        { status: 400 }
      )
    }

    // Crear el administrador
    const admin = await db.user.create({
      data: {
        username,
        password,
        name,
        role: 'admin',
        active: true
      }
    })

    // Asignar criterios permitidos
    if (allowedCriteriaIds && allowedCriteriaIds.length > 0) {
      for (const criteriaId of allowedCriteriaIds) {
        await db.adminCriteria.create({
          data: {
            userId: admin.id,
            criteriaId
          }
        })
      }
    }

    return NextResponse.json({
      success: true,
      admin
    })
  } catch (error: unknown) {
    console.error('Error al crear administrador:', error)
    if (String(error).includes('Unique constraint')) {
      return NextResponse.json(
        { error: 'Ya existe un administrador con ese nombre de usuario' },
        { status: 400 }
      )
    }
    return NextResponse.json(
      { error: 'Error al crear administrador' },
      { status: 500 }
    )
  }
}

// PUT - Actualizar administrador
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, username, password, name, active, allowedCriteriaIds } = body

    if (!id) {
      return NextResponse.json(
        { error: 'ID es requerido' },
        { status: 400 }
      )
    }

    // Actualizar datos básicos
    const updateData: { username?: string; password?: string; name?: string; active?: boolean } = {}
    if (username) updateData.username = username
    if (password) updateData.password = password
    if (name) updateData.name = name
    if (active !== undefined) updateData.active = active

    const admin = await db.user.update({
      where: { id },
      data: updateData
    })

    // Actualizar criterios permitidos
    if (allowedCriteriaIds !== undefined) {
      // Eliminar criterios existentes
      await db.adminCriteria.deleteMany({
        where: { userId: id }
      })

      // Agregar nuevos criterios
      for (const criteriaId of allowedCriteriaIds) {
        await db.adminCriteria.create({
          data: {
            userId: id,
            criteriaId
          }
        })
      }
    }

    return NextResponse.json({
      success: true,
      admin
    })
  } catch (error) {
    console.error('Error al actualizar administrador:', error)
    return NextResponse.json(
      { error: 'Error al actualizar administrador' },
      { status: 500 }
    )
  }
}

// DELETE - Eliminar administrador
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

    // Eliminar criterios permitidos primero
    await db.adminCriteria.deleteMany({
      where: { userId: id }
    })

    // Eliminar administrador
    await db.user.delete({
      where: { id }
    })

    return NextResponse.json({
      success: true,
      message: 'Administrador eliminado correctamente'
    })
  } catch (error) {
    console.error('Error al eliminar administrador:', error)
    return NextResponse.json(
      { error: 'Error al eliminar administrador' },
      { status: 500 }
    )
  }
}

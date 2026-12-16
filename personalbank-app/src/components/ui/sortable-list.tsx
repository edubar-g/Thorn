import {
  DndContext,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { ReactNode } from 'react'

interface SortableContainerProps<T extends { id: string }> {
  items: T[]
  layout?: 'grid' | 'vertical'
  onReorder: (orderedIds: string[]) => void
  children: ReactNode
}

function setDraggingFlag(active: boolean) {
  if (active) {
    document.body.dataset.dndDragging = 'true'
  } else {
    delete document.body.dataset.dndDragging
  }
}

export function SortableContainer<T extends { id: string }>({
  items,
  layout = 'grid',
  onReorder,
  children,
}: SortableContainerProps<T>) {
  const sensors = useSensors(
    useSensor(MouseSensor, {
      activationConstraint: { distance: 6 },
    }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 220, tolerance: 6 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  )

  const handleDragEnd = (event: DragEndEvent) => {
    setDraggingFlag(false)
    const { active, over } = event
    if (!over || active.id === over.id) return

    const ids = items.map((item) => item.id)
    const oldIndex = ids.indexOf(String(active.id))
    const newIndex = ids.indexOf(String(over.id))
    if (oldIndex === -1 || newIndex === -1) return

    onReorder(arrayMove(ids, oldIndex, newIndex))
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={() => setDraggingFlag(true)}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setDraggingFlag(false)}
    >
      <SortableContext
        items={items.map((item) => item.id)}
        strategy={
          layout === 'vertical'
            ? verticalListSortingStrategy
            : rectSortingStrategy
        }
      >
        {children}
      </SortableContext>
    </DndContext>
  )
}

interface SortableItemProps {
  id: string
  className?: string
  children: ReactNode
}

export function SortableItem({
  id,
  className = '',
  children,
}: SortableItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`select-none ${
        isDragging
          ? 'relative z-30 opacity-85 scale-[1.02] rounded-2xl ring-2 ring-slate-900/20 shadow-xl'
          : ''
      } ${className}`}
    >
      {children}
    </div>
  )
}

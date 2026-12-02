import { useEffect, useCallback } from 'react'
import socket from '../services/socket'
import useProductStore from '../store/useProductStore'

// Simple in-memory toast — shows a small notification in the corner
function showToast(message) {
  const existing = document.getElementById('socket-toast')
  if (existing) existing.remove()

  const el = document.createElement('div')
  el.id = 'socket-toast'
  el.textContent = message
  Object.assign(el.style, {
    position: 'fixed', bottom: '24px', right: '24px', zIndex: 9999,
    background: '#1C1C1C', color: '#C9A84C',
    padding: '10px 18px', fontSize: '13px', borderRadius: '4px',
    boxShadow: '0 4px 16px rgba(0,0,0,0.25)',
    border: '1px solid rgba(201,168,76,0.3)',
    fontFamily: 'Inter, sans-serif', letterSpacing: '0.3px',
    animation: 'fadeIn 0.2s ease',
  })

  if (!document.getElementById('socket-toast-style')) {
    const style = document.createElement('style')
    style.id = 'socket-toast-style'
    style.textContent = '@keyframes fadeIn { from { opacity:0; transform:translateY(8px) } to { opacity:1; transform:translateY(0) } }'
    document.head.appendChild(style)
  }

  document.body.appendChild(el)
  setTimeout(() => el.remove(), 3500)
}

export default function useSocket() {
  const { syncProductCreated, syncProductUpdated, syncProductDeleted } = useProductStore()

  const onProductCreated = useCallback((data) => {
    syncProductCreated(data)
    showToast('New product added')
  }, [syncProductCreated])

  const onProductUpdated = useCallback(() => {
    syncProductUpdated()
  }, [syncProductUpdated])

  const onProductDeleted = useCallback(({ id }) => {
    syncProductDeleted(id)
    showToast('Product removed')
  }, [syncProductDeleted])

  const onInventoryUpdated = useCallback(({ product_id, quantity }) => {
    showToast(`Stock updated — Product #${product_id}: ${quantity} units`)
  }, [])

  const onEnquiryCreated = useCallback(() => {
    showToast('New enquiry received!')
  }, [])

  useEffect(() => {
    socket.on('product:created',   onProductCreated)
    socket.on('product:updated',   onProductUpdated)
    socket.on('product:deleted',   onProductDeleted)
    socket.on('inventory:updated', onInventoryUpdated)
    socket.on('enquiry:created',   onEnquiryCreated)

    return () => {
      socket.off('product:created',   onProductCreated)
      socket.off('product:updated',   onProductUpdated)
      socket.off('product:deleted',   onProductDeleted)
      socket.off('inventory:updated', onInventoryUpdated)
      socket.off('enquiry:created',   onEnquiryCreated)
    }
  }, [onProductCreated, onProductUpdated, onProductDeleted, onInventoryUpdated, onEnquiryCreated])
}

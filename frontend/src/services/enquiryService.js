import api from './api'

export const submitEnquiry = (data) =>
  api.post('/enquiries', data).then((r) => r.data)

export const getEnquiries = (params = {}) =>
  api.get('/enquiries', { params }).then((r) => r.data.data)

export const getEnquiry = (id) =>
  api.get(`/enquiries/${id}`).then((r) => r.data.data)

export const updateEnquiryStatus = (id, status) =>
  api.put(`/enquiries/${id}/status`, { status }).then((r) => r.data.data)

export const addEnquiryNote = (id, note) =>
  api.post(`/enquiries/${id}/notes`, { note }).then((r) => r.data.data)

export const deleteEnquiry = (id) =>
  api.delete(`/enquiries/${id}`).then((r) => r.data)

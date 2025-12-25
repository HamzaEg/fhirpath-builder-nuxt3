import { defineEventHandler } from 'h3'

export default defineEventHandler((event) => {
  return {
    message: 'FHIRPath Builder API',
    version: '1.0.0'
  }
})

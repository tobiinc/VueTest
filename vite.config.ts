/// <reference types="vitest/config" />
import fs from 'node:fs'
import path from 'node:path'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

const inlineExternalVueTemplateForTests = (enabled: boolean) => {
  return {
    name: 'inline-external-vue-template-for-tests',
    enforce: 'pre' as const,
    transform(code: string, id: string) {
      if (!enabled || !id.split('?')[0].endsWith('.vue')) return

      const templateMatch = code.match(
        /<template\s+src=(['"])(.*?)\1\s*><\/template>/s,
      )
      if (!templateMatch) return

      const templatePath = path.resolve(path.dirname(id), templateMatch[2])
      const template = fs.readFileSync(templatePath, 'utf8')
      return {
        code: code.replace(
          templateMatch[0],
          `<template>\\n${template}\\n</template>`,
        ),
        map: null,
      }
    },
  }
}

export default defineConfig(({ mode }) => ({
  plugins: [inlineExternalVueTemplateForTests(mode === 'test'), vue()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:3002',
    },
  },
  test: {
    environment: 'jsdom',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: ['src/**/*.{ts,vue}'],
      exclude: ['src/**/*.spec.ts', 'src/**/__test__/**', 'src/**/__tests__/**'],
    },
  },
}))

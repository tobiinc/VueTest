import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { JSDOM } from 'jsdom'

type Fields = {
  st_headline: string
  st_text: string
  st_energy_type: 'gas' | 'strom'
  st_show_history: boolean
  st_success_message: string
}

const template = readFileSync(resolve(process.cwd(), 'cms/sectiontemplates/meterReadingWidget/output_html.fs'), 'utf8')

function render(fields: Fields): string {
  const escape = (value: string) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;')

  let output = template.replace(
    /\$CMS_IF\(([^)]+)\)\$([\s\S]*?)(?:\$CMS_ELSE\$([\s\S]*?))?\$CMS_END_IF\$/g,
    (_, condition: string, positive: string, negative: string | undefined) => {
      const match = /^(!)?(st_text|st_show_history|st_success_message)\.isEmpty$/.exec(condition)
      if (!match) throw new Error(`Nicht unterstützte Bedingung: ${condition}`)
      const value = fields[match[2] as 'st_text' | 'st_show_history' | 'st_success_message']
      const matches = match[1] ? Boolean(value) : !value
      return matches ? positive : negative ?? ''
    },
  )

  output = output.replace(/\$CMS_VALUE\(([^)]+)\)\$/g, (_, expression: string) => {
    const key = expression === 'st_energy_type.value' ? 'st_energy_type' : expression
    if (!(key in fields)) throw new Error(`Nicht unterstütztes Feld: ${expression}`)
    return escape(String(fields[key as keyof Fields]))
  })
  if (/\$CMS_/.test(output)) throw new Error('Nicht ausgewertete FirstSpirit-Anweisung')
  return output
}

const defaults: Fields = {
  st_headline: 'Zählerstand melden',
  st_text: 'Melde uns deinen aktuellen Stand.',
  st_energy_type: 'gas',
  st_show_history: true,
  st_success_message: 'Danke! Wir haben deinen Zählerstand erhalten.',
}

describe('FirstSpirit-Ausgabevorschau', () => {
  it('erzeugt für zwei unterschiedliche Absätze unabhängige Widget-Konfigurationen', () => {
    const html = render(defaults) + render({
      ...defaults,
      st_headline: 'Stromzähler ablesen',
      st_energy_type: 'strom',
      st_show_history: false,
      st_text: '',
      st_success_message: '',
    })
    const document = new JSDOM(html).window.document
    const sections = document.querySelectorAll('section.meter-reading-teaser')
    expect(sections).toHaveLength(2)
    expect(sections[0]?.querySelector('[data-meter-reading-widget]')?.getAttribute('data-energy-type')).toBe('gas')
    expect(sections[0]?.querySelector('[data-meter-reading-widget]')?.getAttribute('data-show-history')).toBe('true')
    expect(sections[1]?.querySelector('[data-meter-reading-widget]')?.getAttribute('data-energy-type')).toBe('strom')
    expect(sections[1]?.querySelector('[data-meter-reading-widget]')?.getAttribute('data-show-history')).toBe('false')
    expect(sections[1]?.querySelector('.meter-reading-teaser__text')).toBeNull()
    expect(sections[1]?.querySelector('[data-meter-reading-widget]')?.hasAttribute('data-success-message')).toBe(false)
    expect(document.querySelectorAll('[id]')).toHaveLength(0)
  })

  it('escaped Anführungszeichen und HTML in Redaktionstexten für Attribute und Inhalt', () => {
    const document = new JSDOM(render({
      ...defaults,
      st_headline: 'Gas & <Strom>',
      st_text: 'Einleitung <script>alert(1)</script>',
      st_success_message: 'Danke "Kunde" & <weiter>',
    })).window.document
    expect(document.querySelector('h2')?.textContent).toBe('Gas & <Strom>')
    expect(document.querySelector('.meter-reading-teaser__text')?.textContent).toBe('Einleitung <script>alert(1)</script>')
    expect(document.querySelector('script')).toBeNull()
    expect(document.querySelector('[data-meter-reading-widget]')?.getAttribute('data-success-message')).toBe('Danke "Kunde" & <weiter>')
  })
})

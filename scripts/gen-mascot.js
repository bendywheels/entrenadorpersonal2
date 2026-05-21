// Generate Flam the athletic fox mascot
require('dotenv').config({ path: '/app/.env' })
const OpenAI = require('openai')
const fs = require('fs')
const path = require('path')

const client = new OpenAI({
  apiKey: process.env.EMERGENT_LLM_KEY,
  baseURL: process.env.EMERGENT_BASE_URL,
})

const PROMPT = `Athletic anthropomorphic fox character mascot named "Flam" for a premium fitness app. Stylized 3D render with smooth modern Pixar-meets-cyberpunk aesthetic. Muscular humanoid fox standing in a dynamic heroic power pose — fists clenched, one arm raised triumphantly, slight forward lean, energy radiating. Bright vibrant ORANGE fur (#FF7A00) with white chest, paws and inner ears, sharp BLACK markings on eyes and ear tips. Wearing modern athletic gear: form-fitting black tank top with neon orange accent stripes, athletic shorts. Confident determined expression with bright friendly eyes, slight smile showing fangs. Glowing neon orange energy aura around hands and feet. Studio lighting with rim light, dramatic cinematic look. Completely isolated on pure transparent background. Centered composition. High detail, polished render, brand mascot quality, sticker-ready, no text, no logo, no shadow on ground.`

async function main() {
  console.log('Generating Flam mascot...')
  const start = Date.now()
  try {
    const result = await client.images.generate({
      model: 'gpt-image-1',
      prompt: PROMPT,
      size: '1024x1024',
      quality: 'high',
      n: 1,
      background: 'transparent',
    })
    const b64 = result.data[0].b64_json
    if (!b64) throw new Error('No b64_json in response')
    const buf = Buffer.from(b64, 'base64')
    const outDir = path.join('/app/public', 'mascot')
    fs.mkdirSync(outDir, { recursive: true })
    const filename = 'flam-v1.png'
    fs.writeFileSync(path.join(outDir, filename), buf)
    console.log(`✓ Saved to /app/public/mascot/${filename}`)
    console.log(`✓ Public URL: /mascot/${filename}`)
    console.log(`✓ Took ${((Date.now() - start) / 1000).toFixed(1)}s`)
  } catch (e) {
    console.error('ERROR:', e?.message)
    console.error('Details:', e?.response?.data || e)
  }
}

main()

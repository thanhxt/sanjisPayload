import { closeSync, openSync, readSync, statSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { HERO_VIDEO } from '@/components/landing-page'
import { GALLERY_VIDEOS } from '@/components/gallery/gallery-content'

/**
 * Guards the landing-page videos against regressions: the gallery files used
 * to be 45 MB each, and the hero was a QuickTime file with its index at the end.
 */
const publicFile = (src: string) => path.join(process.cwd(), 'public', src)

/** Top-level MP4 boxes in file order, plus the raw bytes of the `moov` box. */
function readBoxes(file: string) {
  const fd = openSync(file, 'r')
  const size = statSync(file).size
  const boxes: string[] = []
  let moov: Buffer | undefined
  try {
    const header = Buffer.alloc(16)
    let offset = 0
    while (offset + 8 <= size) {
      readSync(fd, header, 0, 16, offset)
      let boxSize = header.readUInt32BE(0)
      const type = header.toString('latin1', 4, 8)
      if (boxSize === 1) boxSize = Number(header.readBigUInt64BE(8))
      if (boxSize === 0) boxSize = size - offset
      if (boxSize < 8) throw new Error(`Corrupt box "${type}" at ${offset} in ${file}`)
      boxes.push(type)
      if (type === 'moov') {
        moov = Buffer.alloc(boxSize)
        readSync(fd, moov, 0, boxSize, offset)
      }
      offset += boxSize
    }
  } finally {
    closeSync(fd)
  }
  return { boxes, moov }
}

const MB = 1024 * 1024
const videos = [
  { src: HERO_VIDEO, maxBytes: 4 * MB },
  ...GALLERY_VIDEOS.map((src) => ({ src, maxBytes: 6 * MB })),
]

describe.each(videos)('$src', ({ src, maxBytes }) => {
  const file = publicFile(src)
  const { boxes, moov } = readBoxes(file)

  it('is an MP4 file', () => {
    expect(src).toMatch(/\.mp4$/)
    expect(boxes[0]).toBe('ftyp')
  })

  it(`stays under ${maxBytes / MB} MB`, () => {
    expect(statSync(file).size).toBeLessThan(maxBytes)
  })

  it('has its index before the media data, so playback can start right away', () => {
    expect(boxes).toContain('moov')
    expect(boxes.indexOf('moov')).toBeLessThan(boxes.indexOf('mdat'))
  })

  it('is H.264 and carries no audio track (it always plays muted)', () => {
    expect(moov!.includes('avc1')).toBe(true)
    expect(moov!.includes('soun')).toBe(false)
  })
})

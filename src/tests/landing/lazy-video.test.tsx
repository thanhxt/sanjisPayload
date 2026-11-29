// @vitest-environment happy-dom
import { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi, type Mock } from 'vitest'
import LazyVideo from '@/components/lazy-video'
import { mount } from '../seasonal/dom-helpers'

type Entry = { isIntersecting: boolean }

let observers: MockIntersectionObserver[] = []

class MockIntersectionObserver {
  callback: (entries: Entry[]) => void
  options?: IntersectionObserverInit
  observe = vi.fn()
  disconnect = vi.fn()

  constructor(callback: (entries: Entry[]) => void, options?: IntersectionObserverInit) {
    this.callback = callback
    this.options = options
    observers.push(this)
  }
}

function scroll(isIntersecting: boolean) {
  act(() => observers.at(-1)!.callback([{ isIntersecting }]))
}

let play: Mock<() => Promise<void>>
let pause: Mock<() => void>
let mounted: ReturnType<typeof mount> | undefined

beforeEach(() => {
  observers = []
  vi.stubGlobal('IntersectionObserver', MockIntersectionObserver)
  play = vi.fn<() => Promise<void>>().mockResolvedValue(undefined)
  pause = vi.fn<() => void>()
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(play)
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(pause)
})

afterEach(() => {
  mounted?.unmount()
  mounted = undefined
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

const video = () => mounted!.container.querySelector('video')!

describe('LazyVideo', () => {
  it('downloads nothing before it scrolls near the viewport', () => {
    mounted = mount(<LazyVideo src="/gallery1.mp4" />)

    expect(video().getAttribute('src')).toBeNull()
    expect(video().getAttribute('preload')).toBe('none')
    expect(observers[0].observe).toHaveBeenCalledWith(video())
    expect(observers[0].options?.rootMargin).toBe('200px')
    expect(play).not.toHaveBeenCalled()
  })

  it('sets the source and plays once it intersects', () => {
    mounted = mount(<LazyVideo src="/gallery1.mp4" />)
    scroll(true)

    expect(video().getAttribute('src')).toBe('/gallery1.mp4')
    expect(play).toHaveBeenCalledTimes(1)
  })

  it('pauses when scrolled away and resumes when it comes back', () => {
    mounted = mount(<LazyVideo src="/gallery1.mp4" />)
    scroll(true)
    scroll(false)

    expect(pause).toHaveBeenCalledTimes(1)
    expect(video().getAttribute('src')).toBe('/gallery1.mp4')

    scroll(true)
    expect(play).toHaveBeenCalledTimes(2)
  })

  it('stays unloaded (and is not paused) while it never intersected', () => {
    mounted = mount(<LazyVideo src="/gallery2.mp4" />)
    scroll(false)

    expect(video().getAttribute('src')).toBeNull()
    expect(pause).not.toHaveBeenCalled()
  })

  it('passes a custom rootMargin through to the observer', () => {
    mounted = mount(<LazyVideo src="/gallery1.mp4" rootMargin="0px" />)
    expect(observers[0].options?.rootMargin).toBe('0px')
  })

  it('loads right away where IntersectionObserver is missing', () => {
    vi.stubGlobal('IntersectionObserver', undefined)
    mounted = mount(<LazyVideo src="/gallery1.mp4" />)

    expect(video().getAttribute('src')).toBe('/gallery1.mp4')
    expect(play).toHaveBeenCalledTimes(1)
  })

  it('swallows a blocked autoplay instead of throwing', async () => {
    play.mockRejectedValue(new DOMException('blocked', 'NotAllowedError'))
    mounted = mount(<LazyVideo src="/gallery1.mp4" />)
    scroll(true)

    await act(async () => {}) // let the rejected promise settle
    expect(play).toHaveBeenCalledTimes(1)
  })

  it('disconnects the observer on unmount', () => {
    mounted = mount(<LazyVideo src="/gallery1.mp4" />)
    const observer = observers[0]
    mounted.unmount()
    mounted = undefined

    expect(observer.disconnect).toHaveBeenCalled()
  })
})

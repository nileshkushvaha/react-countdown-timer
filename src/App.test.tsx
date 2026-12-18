import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import App from './App'
import { ring } from './sound'

vi.mock('./sound', () => ({ allowSound: vi.fn(), ring: vi.fn() }))

// Stands in for the worker, which the test environment does not have.
class FakeWorker {
  onmessage?: () => void
  private id = setInterval(() => this.onmessage?.(), 200)
  terminate() {
    clearInterval(this.id)
  }
}

beforeEach(() => {
  vi.useFakeTimers({ now: new Date('2026-12-18T10:00:00Z') })
  vi.stubGlobal('Worker', FakeWorker)
})

afterEach(() => {
  cleanup()
  localStorage.clear()
  vi.clearAllMocks()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

// One second at a time, so that React draws in between as it does in a browser.
function wait(seconds: number) {
  for (let i = 0; i < seconds; i++) act(() => vi.advanceTimersByTime(1000))
}
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }))
const time = () => screen.getByRole('timer').textContent
const setTime = (value: string) => {
  fireEvent.change(screen.getByLabelText('Set a time'), { target: { value } })
  click('Set')
}

it('counts down, rings once and can start again', () => {
  render(<App />)
  setTime('0:10')
  click('Start')
  wait(4)
  expect(time()).toBe('0:06')
  wait(10)
  expect(time()).toBe('0:00')
  expect(screen.getByRole('status').textContent).toBe('Time is up')
  expect(document.title).toBe('Time is up')
  expect(ring).toHaveBeenCalledTimes(1)
  click('Start again')
  expect(time()).toBe('0:10')
})

it('goes on after a reload', () => {
  render(<App />)
  click('Start')
  wait(60)
  cleanup()
  vi.setSystemTime(Date.now() + 60_000)
  render(<App />)
  expect(time()).toBe('3:00')
  wait(1)
  expect(time()).toBe('2:59')
})

it('repeats, also when that is switched on while it runs', () => {
  render(<App />)
  setTime('0:10')
  click('Start')
  fireEvent.click(screen.getByLabelText('Repeat'))
  wait(25)
  expect(screen.getByRole('status').textContent).toBe('Running, round 3')
  expect(time()).toBe('0:05')
  expect(ring).toHaveBeenCalledTimes(2)
})

it('stays silent when sound is off', () => {
  render(<App />)
  fireEvent.click(screen.getByLabelText('Sound'))
  setTime('0:01')
  click('Start')
  wait(2)
  expect(ring).not.toHaveBeenCalled()
})

it('uses Space and R, but not while you type', () => {
  render(<App />)
  fireEvent.keyDown(document.body, { code: 'Space', key: ' ' })
  wait(10)
  expect(time()).toBe('4:50')
  fireEvent.keyDown(screen.getByLabelText('Set a time'), { code: 'KeyR', key: 'r' })
  expect(time()).toBe('4:50')
  fireEvent.keyDown(document.body, { code: 'KeyR', key: 'r' })
  expect(time()).toBe('5:00')
})

it('explains a time it cannot read, and keeps your own times', () => {
  render(<App />)
  setTime('soon')
  expect(screen.getByRole('alert').textContent).toContain('like 1:30')
  expect(time()).toBe('5:00')
  setTime('12:30')
  click('Keep 12:30')
  cleanup()
  render(<App />)
  click('15:00')
  click('12:30')
  expect(time()).toBe('12:30')
  click('Remove 12:30')
  expect(screen.queryByRole('button', { name: '12:30' })).toBeNull()
})

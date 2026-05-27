'use client'

import { useEffect, useRef } from 'react'

export default function Cursor() {
  const dotRef = useRef<HTMLDivElement>(null)
  const followerRef = useRef<HTMLDivElement>(null)
  const mxRef = useRef(0)
  const myRef = useRef(0)
  const fxRef = useRef(0)
  const fyRef = useRef(0)
  const rafRef = useRef<number>(0)

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      mxRef.current = e.clientX
      myRef.current = e.clientY
      if (dotRef.current) {
        dotRef.current.style.left = e.clientX + 'px'
        dotRef.current.style.top = e.clientY + 'px'
      }
    }
    document.addEventListener('mousemove', onMove)

    function loop() {
      fxRef.current += (mxRef.current - fxRef.current) * 0.13
      fyRef.current += (myRef.current - fyRef.current) * 0.13
      if (followerRef.current) {
        followerRef.current.style.left = fxRef.current + 'px'
        followerRef.current.style.top = fyRef.current + 'px'
      }
      rafRef.current = requestAnimationFrame(loop)
    }
    rafRef.current = requestAnimationFrame(loop)

    return () => {
      document.removeEventListener('mousemove', onMove)
      cancelAnimationFrame(rafRef.current)
    }
  }, [])

  useEffect(() => {
    const enter = (e: MouseEvent) => {
      if ((e.target as Element).closest('a,button,.catc,.hpc,.pc,.det-sabor-pill')) {
        dotRef.current?.classList.add('ch')
        followerRef.current?.classList.add('ch')
      }
    }
    const leave = (e: MouseEvent) => {
      if ((e.target as Element).closest('a,button,.catc,.hpc,.pc,.det-sabor-pill')) {
        dotRef.current?.classList.remove('ch')
        followerRef.current?.classList.remove('ch')
      }
    }
    document.addEventListener('mouseover', enter)
    document.addEventListener('mouseout', leave)
    return () => {
      document.removeEventListener('mouseover', enter)
      document.removeEventListener('mouseout', leave)
    }
  }, [])

  return (
    <>
      <div id="cr" ref={dotRef} />
      <div id="cf" ref={followerRef} />
    </>
  )
}

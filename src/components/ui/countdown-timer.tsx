'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { HiClock } from 'react-icons/hi'

interface CountdownTimerProps {
  targetDate: string
  brideName: string
  groomName: string
  className?: string
}

interface TimeLeft {
  days: number
  hours: number
  minutes: number
  seconds: number
}

export default function CountdownTimer({ 
  targetDate, 
  brideName, 
  groomName,
  className = "" 
}: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  })
  const [isExpired, setIsExpired] = useState(false)

  useEffect(() => {
    const calculateTimeLeft = () => {
      const difference = +new Date(targetDate) - +new Date()
      
      if (difference > 0) {
        return {
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60)
        }
      } else {
        setIsExpired(true)
        return { days: 0, hours: 0, minutes: 0, seconds: 0 }
      }
    }

    // Calculate initial time
    setTimeLeft(calculateTimeLeft())

    // Update every second
    const timer = setInterval(() => {
      const newTimeLeft = calculateTimeLeft()
      setTimeLeft(newTimeLeft)
    }, 1000)

    return () => clearInterval(timer)
  }, [targetDate])

  const timeUnits = [
    { label: 'Days', value: timeLeft.days },
    { label: 'Hours', value: timeLeft.hours },
    { label: 'Minutes', value: timeLeft.minutes },
    { label: 'Seconds', value: timeLeft.seconds }
  ]

  if (isExpired) {
    return (
      <Card className={`text-center ${className}`}>
        <CardContent className="p-6">
          <HiClock className="w-16 h-16 text-pink-600 mx-auto mb-4" />
          <h3 className="text-2xl font-semibold text-gray-900 mb-2">
            The Big Day is Here! 🎉
          </h3>
          <p className="text-gray-600">
            {brideName} & {groomName}'s wedding day has arrived!
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={`text-center ${className}`}>
      <CardContent className="p-6">
        <div className="flex items-center justify-center mb-4">
          <HiClock className="w-8 h-8 text-pink-600 mr-2" />
          <h3 className="text-xl font-semibold text-gray-900">
            Countdown to Our Special Day
          </h3>
        </div>
        
        <div className="grid grid-cols-4 gap-4">
          {timeUnits.map((unit, index) => (
            <div key={unit.label} className="flex flex-col">
              <div className="bg-gradient-to-br from-pink-100 to-rose-200 rounded-lg p-4 mb-2">
                <div className="text-2xl md:text-3xl font-bold text-pink-800">
                  {unit.value.toString().padStart(2, '0')}
                </div>
              </div>
              <div className="text-sm font-medium text-gray-600 uppercase tracking-wide">
                {unit.label}
              </div>
            </div>
          ))}
        </div>
        
        <div className="mt-6 text-gray-600">
          <p className="text-lg">
            Until {brideName} & {groomName} say "I do"
          </p>
          <p className="text-sm mt-1">
            {new Date(targetDate).toLocaleDateString('en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </p>
        </div>
      </CardContent>
    </Card>
  )
}

// Compact version for smaller spaces
export function CompactCountdownTimer({ 
  targetDate, 
  className = "" 
}: { 
  targetDate: string
  className?: string 
}) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  })
  const [isExpired, setIsExpired] = useState(false)

  useEffect(() => {
    const calculateTimeLeft = () => {
      const difference = +new Date(targetDate) - +new Date()
      
      if (difference > 0) {
        return {
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60)
        }
      } else {
        setIsExpired(true)
        return { days: 0, hours: 0, minutes: 0, seconds: 0 }
      }
    }

    setTimeLeft(calculateTimeLeft())
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft())
    }, 1000)

    return () => clearInterval(timer)
  }, [targetDate])

  if (isExpired) {
    return (
      <div className={`flex items-center justify-center space-x-2 text-pink-600 ${className}`}>
        <HiClock className="w-5 h-5" />
        <span className="font-medium">Today's the day! 🎉</span>
      </div>
    )
  }

  return (
    <div className={`flex items-center justify-center space-x-4 ${className}`}>
      <HiClock className="w-5 h-5 text-pink-600" />
      <div className="flex space-x-1 text-sm font-mono">
        <span className="bg-pink-100 text-pink-800 px-2 py-1 rounded">
          {timeLeft.days}d
        </span>
        <span className="bg-pink-100 text-pink-800 px-2 py-1 rounded">
          {timeLeft.hours.toString().padStart(2, '0')}h
        </span>
        <span className="bg-pink-100 text-pink-800 px-2 py-1 rounded">
          {timeLeft.minutes.toString().padStart(2, '0')}m
        </span>
        <span className="bg-pink-100 text-pink-800 px-2 py-1 rounded">
          {timeLeft.seconds.toString().padStart(2, '0')}s
        </span>
      </div>
    </div>
  )
}
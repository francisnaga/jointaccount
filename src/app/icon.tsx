import { ImageResponse } from 'next/og'

export const size = {
  width: 512,
  height: 512,
}
export const contentType = 'image/png'

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          background: 'radial-gradient(circle at 50% 42%, #11417A 0%, #0A2F5C 72%)',
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: '22%',
        }}
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="354" height="236" viewBox="0 0 60 40" fill="none">
          <circle cx="21" cy="20" r="13.5" stroke="#FFFFFF" strokeWidth="4.5" />
          <circle cx="39" cy="20" r="13.5" stroke="#FFFFFF" strokeWidth="4.5" />
          <path d="M 30 9.94 A 13.5 13.5 0 0 1 30 30.06" stroke="#5AA2E6" strokeWidth="4.5" />
          <path d="M 30 9.94 A 13.5 13.5 0 0 0 30 30.06" stroke="#5AA2E6" strokeWidth="4.5" />
        </svg>
      </div>
    ),
    { ...size }
  )
}

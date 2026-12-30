'use client'

import React from 'react'
import { useFormStatus } from 'react-dom'
import { Loader2 } from '@/components/icons'
import { cn } from '@/lib/utils'

interface SubmitButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    loadingText?: string
}

export function SubmitButton({ 
    children, 
    className, 
    loadingText, 
    ...props 
}: SubmitButtonProps) {
    const { pending } = useFormStatus()

    return (
        <button
            {...props}
            disabled={pending || props.disabled}
            className={cn(
                "relative flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-70 disabled:active:scale-100 disabled:cursor-not-allowed",
                className
            )}
        >
            {pending && (
                <Loader2 className="h-4 w-4 animate-spin" />
            )}
            <span>
                {pending && loadingText ? loadingText : children}
            </span>
        </button>
    )
}

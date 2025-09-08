"use client"

import { Button } from "@/components/ui/button"
import { ArrowLeft, RotateCcw, Home } from "lucide-react"

interface NavigationControlsProps {
  currentStage: "input" | "analysis" | "qa" | "complete"
  onBack?: () => void
  onReset?: () => void
  onHome?: () => void
  showBack?: boolean
  showReset?: boolean
  showHome?: boolean
}

export default function NavigationControls({
  currentStage,
  onBack,
  onReset,
  onHome,
  showBack = true,
  showReset = true,
  showHome = false,
}: NavigationControlsProps) {
  return (
    <div className="flex items-center justify-between w-full">
      <div className="flex gap-2">
        {showBack && onBack && currentStage !== "input" && (
          <Button variant="outline" size="sm" onClick={onBack} className="flex items-center gap-2 bg-transparent">
            <ArrowLeft className="w-4 h-4" />
            返回上一步
          </Button>
        )}
        {showHome && onHome && (
          <Button variant="ghost" size="sm" onClick={onHome} className="flex items-center gap-2">
            <Home className="w-4 h-4" />
            首頁
          </Button>
        )}
      </div>

      <div className="flex gap-2">
        {showReset && onReset && currentStage !== "input" && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onReset}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground"
          >
            <RotateCcw className="w-4 h-4" />
            重新開始
          </Button>
        )}
      </div>
    </div>
  )
}

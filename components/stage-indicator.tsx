"use client"

import { Badge } from "@/components/ui/badge"
import { CheckCircle, Circle, Clock } from "lucide-react"

interface StageIndicatorProps {
  currentStage: "input" | "analysis" | "qa" | "complete"
}

const stages = [
  { id: "input", name: "財務資料輸入", description: "輸入基本財務資訊" },
  { id: "analysis", name: "AI分析", description: "智能分析財務結構" },
  { id: "qa", name: "智能問答", description: "深度收集財務細節" },
  { id: "complete", name: "分析完成", description: "生成財務報告" },
]

export default function StageIndicator({ currentStage }: StageIndicatorProps) {
  const getCurrentStageIndex = () => {
    return stages.findIndex((stage) => stage.id === currentStage)
  }

  const currentIndex = getCurrentStageIndex()

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Desktop View */}
      <div className="hidden md:flex justify-between items-center relative">
        {/* Progress Line */}
        <div className="absolute top-6 left-0 right-0 h-0.5 bg-border z-0">
          <div
            className="h-full bg-accent transition-all duration-500 ease-in-out"
            style={{ width: `${(currentIndex / (stages.length - 1)) * 100}%` }}
          />
        </div>

        {stages.map((stage, index) => {
          const isCompleted = index < currentIndex
          const isCurrent = index === currentIndex
          const isPending = index > currentIndex

          return (
            <div key={stage.id} className="flex flex-col items-center relative z-10">
              <div
                className={`
                w-12 h-12 rounded-full flex items-center justify-center mb-3 transition-all duration-300
                ${
                  isCompleted
                    ? "bg-accent text-accent-foreground"
                    : isCurrent
                      ? "bg-accent/20 text-accent border-2 border-accent"
                      : "bg-muted text-muted-foreground"
                }
              `}
              >
                {isCompleted ? (
                  <CheckCircle className="w-6 h-6" />
                ) : isCurrent ? (
                  <Clock className="w-6 h-6 animate-pulse" />
                ) : (
                  <Circle className="w-6 h-6" />
                )}
              </div>
              <div className="text-center max-w-32">
                <p
                  className={`font-medium text-sm mb-1 ${
                    isCurrent ? "text-accent" : isCompleted ? "text-foreground" : "text-muted-foreground"
                  }`}
                >
                  {stage.name}
                </p>
                <p className="text-xs text-muted-foreground leading-tight">{stage.description}</p>
              </div>
            </div>
          )
        })}
      </div>

      {/* Mobile View */}
      <div className="md:hidden space-y-4">
        <div className="flex justify-center space-x-2">
          {stages.map((stage, index) => {
            const isCompleted = index < currentIndex
            const isCurrent = index === currentIndex

            return (
              <Badge
                key={stage.id}
                variant={isCurrent ? "default" : isCompleted ? "secondary" : "outline"}
                className="px-3 py-1 text-xs"
              >
                {stage.name}
              </Badge>
            )
          })}
        </div>
        <div className="text-center">
          <p className="text-sm text-muted-foreground">{stages[currentIndex]?.description}</p>
        </div>
      </div>
    </div>
  )
}

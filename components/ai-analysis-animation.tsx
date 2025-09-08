"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Brain, Search, BarChart3, CheckCircle, Loader2 } from "lucide-react"

interface AnalysisStep {
  id: string
  title: string
  description: string
  icon: React.ReactNode
  duration: number
}

const analysisSteps: AnalysisStep[] = [
  {
    id: "identify",
    title: "識別收支結構",
    description: "正在分析您的收入來源和支出項目...",
    icon: <Search className="w-6 h-6" />,
    duration: 2500,
  },
  {
    id: "analyze",
    title: "分析資金分佈",
    description: "計算各項目佔比和現金流模式...",
    icon: <BarChart3 className="w-6 h-6" />,
    duration: 3000,
  },
  {
    id: "evaluate",
    title: "評估合理性",
    description: "檢視財務結構的健康度和風險點...",
    icon: <Brain className="w-6 h-6" />,
    duration: 2500,
  },
  {
    id: "generate",
    title: "生成問題清單",
    description: "根據分析結果準備個人化問題...",
    icon: <CheckCircle className="w-6 h-6" />,
    duration: 2000,
  },
]

interface AIAnalysisAnimationProps {
  onComplete: () => void
}

export default function AIAnalysisAnimation({ onComplete }: AIAnalysisAnimationProps) {
  const [currentStep, setCurrentStep] = useState(0)
  const [progress, setProgress] = useState(0)
  const [completedSteps, setCompletedSteps] = useState<string[]>([])

  useEffect(() => {
    let totalDuration = 0
    let currentDuration = 0

    // 計算總時間
    analysisSteps.forEach((step) => {
      totalDuration += step.duration
    })

    const runSteps = async () => {
      for (let i = 0; i < analysisSteps.length; i++) {
        setCurrentStep(i)

        // 動畫進度條
        const stepDuration = analysisSteps[i].duration
        const startProgress = (currentDuration / totalDuration) * 100
        const endProgress = ((currentDuration + stepDuration) / totalDuration) * 100

        const progressInterval = setInterval(() => {
          setProgress((prev) => {
            const newProgress = prev + (endProgress - startProgress) / (stepDuration / 50)
            if (newProgress >= endProgress) {
              clearInterval(progressInterval)
              return endProgress
            }
            return newProgress
          })
        }, 50)

        await new Promise((resolve) => setTimeout(resolve, stepDuration))

        setCompletedSteps((prev) => [...prev, analysisSteps[i].id])
        currentDuration += stepDuration
      }

      // 完成後等待一秒再跳轉
      setTimeout(() => {
        onComplete()
      }, 1000)
    }

    runSteps()
  }, [onComplete])

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Loader2 className="w-8 h-8 animate-spin text-accent" />
            <h1 className="text-4xl font-bold text-foreground">AI智能分析中</h1>
          </div>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            正在深度分析您的財務資料，為您量身定制專業問題
          </p>
        </div>

        {/* Stage Indicator */}
        <div className="flex justify-center space-x-4">
          <Badge variant="outline" className="px-4 py-2">
            階段一：財務資料輸入
          </Badge>
          <Badge variant="default" className="px-4 py-2">
            階段二：AI分析
          </Badge>
          <Badge variant="outline" className="px-4 py-2">
            階段三：智能問答
          </Badge>
        </div>

        {/* Main Analysis Card */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl text-center">分析進度</CardTitle>
          </CardHeader>
          <CardContent className="space-y-8">
            {/* Progress Bar */}
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">整體進度</span>
                <span className="font-medium">{Math.round(progress)}%</span>
              </div>
              <Progress value={progress} className="h-3" />
            </div>

            {/* Analysis Steps */}
            <div className="space-y-6">
              {analysisSteps.map((step, index) => {
                const isCompleted = completedSteps.includes(step.id)
                const isCurrent = currentStep === index
                const isPending = index > currentStep

                return (
                  <div
                    key={step.id}
                    className={`flex items-start gap-4 p-4 rounded-lg transition-all duration-500 ${
                      isCurrent ? "bg-accent/10 border-2 border-accent/30" : isCompleted ? "bg-muted/50" : "bg-muted/20"
                    }`}
                  >
                    <div
                      className={`flex items-center justify-center w-12 h-12 rounded-full transition-all duration-300 ${
                        isCompleted
                          ? "bg-accent text-accent-foreground"
                          : isCurrent
                            ? "bg-accent/20 text-accent animate-pulse"
                            : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {isCompleted ? (
                        <CheckCircle className="w-6 h-6" />
                      ) : isCurrent ? (
                        <div className="animate-spin">{step.icon}</div>
                      ) : (
                        step.icon
                      )}
                    </div>
                    <div className="flex-1 space-y-1">
                      <h3
                        className={`font-semibold text-lg ${
                          isCurrent ? "text-accent" : isCompleted ? "text-foreground" : "text-muted-foreground"
                        }`}
                      >
                        {step.title}
                      </h3>
                      <p
                        className={`text-sm ${
                          isCurrent
                            ? "text-accent/80"
                            : isCompleted
                              ? "text-muted-foreground"
                              : "text-muted-foreground/60"
                        }`}
                      >
                        {step.description}
                      </p>
                      {isCompleted && (
                        <Badge variant="secondary" className="text-xs mt-2">
                          已完成
                        </Badge>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Analysis Insights */}
            <div className="bg-accent/5 border border-accent/20 rounded-lg p-6">
              <h4 className="font-semibold text-accent mb-3">分析洞察</h4>
              <div className="grid md:grid-cols-2 gap-4 text-sm">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-chart-1 rounded-full"></div>
                    <span>識別到 5 個主要收入來源</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-chart-2 rounded-full"></div>
                    <span>發現 8 個支出類別</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-chart-3 rounded-full"></div>
                    <span>檢測到 3 個潛在風險點</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-chart-4 rounded-full"></div>
                    <span>生成 7 個關鍵問題</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-chart-5 rounded-full"></div>
                    <span>準備個人化建議</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Edit3, Calculator, TrendingUp, FileText } from "lucide-react"
import AIAnalysisAnimation from "@/components/ai-analysis-animation"
import IntelligentQAEngine from "@/components/intelligent-qa-engine"
import StageIndicator from "@/components/stage-indicator"
import NavigationControls from "@/components/navigation-controls"

const defaultFinancialData = `我是一個小型服飾店的經營者，目前的財務狀況如下：

營業收入：
- 每月營業額約8-15萬元不等，淡旺季差異較大
- 偶爾會有其他收入，但不太穩定

支出部分：
- 房貸：每月固定繳款3.2萬元
- 進貨成本：大約佔營業額的40-50%
- 員工薪資：有一位兼職員工
- 信用卡債務：目前有一些卡債，每月最低應繳約8千元
- 親友借款：之前向親戚借了一筆錢，每月需還款1.5萬元
- 家庭生活費：包含水電、伙食、交通等日常開銷

我想了解每個月的現金流狀況，看看是否有改善的空間。`

interface FinancialSummary {
  totalIncome: number
  totalExpenses: number
  netCashFlow: number
  debtBurden: number
  riskLevel: "low" | "medium" | "high"
}

export default function FinancialQASystem() {
  const [currentStage, setCurrentStage] = useState<"input" | "analysis" | "qa" | "complete">("input")
  const [financialData, setFinancialData] = useState(defaultFinancialData)
  const [isEditing, setIsEditing] = useState(false)
  const [finalSummary, setFinalSummary] = useState<FinancialSummary | null>(null)

  const handleStartAnalysis = () => {
    setCurrentStage("analysis")
  }

  const handleAnalysisComplete = () => {
    setCurrentStage("qa")
  }

  const handleSkipToQA = () => {
    setCurrentStage("qa")
  }

  const handleQAComplete = (summary: FinancialSummary) => {
    setFinalSummary(summary)
    setCurrentStage("complete")
  }

  const handleBack = () => {
    switch (currentStage) {
      case "analysis":
        setCurrentStage("input")
        break
      case "qa":
        setCurrentStage("input") // 跳過分析階段直接回到輸入
        break
      case "complete":
        setCurrentStage("qa")
        break
    }
  }

  const handleReset = () => {
    setCurrentStage("input")
    setFinancialData(defaultFinancialData)
    setFinalSummary(null)
    setIsEditing(false)
  }

  const handleEdit = () => {
    setIsEditing(true)
  }

  const handleSaveEdit = () => {
    setIsEditing(false)
  }

  if (currentStage === "analysis") {
    return (
      <div className="min-h-screen bg-background">
        <div className="p-6 space-y-6">
          <StageIndicator currentStage={currentStage} />
          <NavigationControls currentStage={currentStage} onBack={handleBack} onReset={handleReset} />
        </div>
        <AIAnalysisAnimation onComplete={handleAnalysisComplete} />
      </div>
    )
  }

  if (currentStage === "qa") {
    return (
      <div className="min-h-screen bg-background">
        <div className="p-6 space-y-6">
          <StageIndicator currentStage={currentStage} />
          <NavigationControls currentStage={currentStage} onBack={handleBack} onReset={handleReset} />
        </div>
        <IntelligentQAEngine financialData={financialData} onComplete={handleQAComplete} />
      </div>
    )
  }

  if (currentStage === "complete") {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-4xl mx-auto space-y-8">
          <StageIndicator currentStage={currentStage} />

          <NavigationControls currentStage={currentStage} onBack={handleBack} onReset={handleReset} showBack={true} />

          {/* Completion Header */}
          <div className="text-center space-y-4">
            <div className="flex items-center justify-center gap-3 mb-4">
              <TrendingUp className="w-8 h-8 text-accent" />
              <h1 className="text-4xl font-bold text-foreground">財務分析完成</h1>
            </div>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              恭喜！您已完成完整的財務問答流程，以下是您的現金流分析結果
            </p>
          </div>

          {/* Summary Card */}
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="text-2xl flex items-center gap-2">
                <FileText className="w-6 h-6" />
                財務分析摘要
              </CardTitle>
              <CardDescription>基於您提供的詳細財務資訊生成的專業分析報告</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {finalSummary && (
                <>
                  <div className="grid md:grid-cols-3 gap-6">
                    <div className="bg-chart-1/10 border border-chart-1/20 rounded-lg p-4 text-center">
                      <h3 className="font-semibold text-chart-1 mb-2">月總收入</h3>
                      <p className="text-2xl font-bold">{finalSummary.totalIncome.toLocaleString()}元</p>
                    </div>
                    <div className="bg-chart-2/10 border border-chart-2/20 rounded-lg p-4 text-center">
                      <h3 className="font-semibold text-chart-2 mb-2">月總支出</h3>
                      <p className="text-2xl font-bold">{finalSummary.totalExpenses.toLocaleString()}元</p>
                    </div>
                    <div
                      className={`border rounded-lg p-4 text-center ${
                        finalSummary.netCashFlow >= 0
                          ? "bg-chart-1/10 border-chart-1/20"
                          : "bg-destructive/10 border-destructive/20"
                      }`}
                    >
                      <h3
                        className={`font-semibold mb-2 ${
                          finalSummary.netCashFlow >= 0 ? "text-chart-1" : "text-destructive"
                        }`}
                      >
                        淨現金流
                      </h3>
                      <p className="text-2xl font-bold">
                        {finalSummary.netCashFlow >= 0 ? "+" : ""}
                        {finalSummary.netCashFlow.toLocaleString()}元
                      </p>
                    </div>
                  </div>

                  <div className="bg-muted/50 rounded-lg p-6">
                    <h4 className="font-semibold mb-4">關鍵指標</h4>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">債務負擔比例</p>
                        <p className="text-xl font-semibold">{finalSummary.debtBurden}%</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {finalSummary.debtBurden > 40
                            ? "偏高，建議優化債務結構"
                            : finalSummary.debtBurden > 25
                              ? "適中，需持續關注"
                              : "良好"}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">財務風險等級</p>
                        <div className="flex items-center gap-2">
                          <div
                            className={`w-3 h-3 rounded-full ${
                              finalSummary.riskLevel === "high"
                                ? "bg-destructive"
                                : finalSummary.riskLevel === "medium"
                                  ? "bg-chart-2"
                                  : "bg-chart-1"
                            }`}
                          />
                          <span className="text-xl font-semibold">
                            {finalSummary.riskLevel === "high"
                              ? "高風險"
                              : finalSummary.riskLevel === "medium"
                                ? "中等風險"
                                : "低風險"}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          {finalSummary.riskLevel === "high"
                            ? "需要立即改善現金流"
                            : finalSummary.riskLevel === "medium"
                              ? "建議優化收支結構"
                              : "財務狀況良好"}
                        </p>
                      </div>
                    </div>
                  </div>
                </>
              )}

              <div className="flex gap-4 pt-4">
                <Button onClick={handleReset} size="lg" className="flex-1">
                  開始新的分析
                </Button>
                <Button onClick={handleBack} variant="outline" size="lg">
                  返回問答
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold text-foreground">AI引導式財務問答展示系統</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            透過智能對話收集完整財務資訊，分析月現金流狀況，提供專業財務建議
          </p>
        </div>

        <StageIndicator currentStage={currentStage} />

        {/* Main Input Card */}
        <Card className="shadow-lg">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-2xl">財務資料輸入</CardTitle>
                <CardDescription className="text-lg mt-2">
                  請描述您的財務狀況，包含收入、支出、債務等資訊
                </CardDescription>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleEdit}
                className="flex items-center gap-2 bg-transparent"
              >
                <Edit3 className="w-4 h-4" />
                編輯
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {isEditing ? (
              <div className="space-y-4">
                <Textarea
                  value={financialData}
                  onChange={(e) => setFinancialData(e.target.value)}
                  className="min-h-[400px] text-base leading-relaxed"
                  placeholder="請輸入您的財務資料..."
                />
                <div className="flex gap-3">
                  <Button onClick={handleSaveEdit} className="flex items-center gap-2">
                    儲存修改
                  </Button>
                  <Button variant="outline" onClick={() => setIsEditing(false)}>
                    取消
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="bg-muted p-6 rounded-lg">
                  <div className="whitespace-pre-wrap text-base leading-relaxed text-foreground">{financialData}</div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-4 pt-4">
                  <Button onClick={handleStartAnalysis} size="lg" className="flex items-center gap-2 px-8">
                    <Calculator className="w-5 h-5" />
                    開始AI分析
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Test Case Info */}
        <Card className="bg-muted/30 border-muted-foreground/20">
          <CardHeader>
            <CardTitle className="text-lg text-foreground">測試案例說明</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4 text-sm">
              <div>
                <h4 className="font-semibold mb-2 text-foreground">資訊缺漏點：</h4>
                <ul className="space-y-1 text-foreground/80">
                  <li>• 營業收入具體分佈</li>
                  <li>• 其他收入來源詳情</li>
                  <li>• 員工薪資具體金額</li>
                  <li>• 信用卡債務總額</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold mb-2 text-foreground">AI將深入了解：</h4>
                <ul className="space-y-1 text-foreground/80">
                  <li>• 月平均現金流計算</li>
                  <li>• 債務壓力評估</li>
                  <li>• 成本結構分析</li>
                  <li>• 改善建議方向</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

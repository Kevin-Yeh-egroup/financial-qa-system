"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Edit3, MessageCircle, CheckCircle, AlertCircle, TrendingUp, Calculator, RefreshCw } from "lucide-react"

interface Question {
  id: string
  category: string
  question: string
  type: "number" | "text" | "range"
  unit?: string
  placeholder?: string
  required: boolean
}

interface Answer {
  questionId: string
  value: string
  isEditing?: boolean
}

interface FinancialSummary {
  totalIncome: number
  totalExpenses: number
  netCashFlow: number
  debtBurden: number
  riskLevel: "low" | "medium" | "high"
  riskReasons: string[]
  recommendations: string[]
}

const generateQuestions = (financialData: string): Question[] => {
  const questions: Question[] = [
    {
      id: "monthly_revenue_detail",
      category: "營業收入",
      question: "您的月營業額波動很大，請問最近3個月的平均營業額是多少？",
      type: "number",
      unit: "元",
      placeholder: "請輸入金額",
      required: true,
    },
    {
      id: "total_debt_burden",
      category: "債務詳情",
      question: "您目前的總債務包含信用卡、親友借款等，每月需要償還的金額是多少？",
      type: "number",
      unit: "元",
      placeholder: "請輸入金額",
      required: true,
    },
    {
      id: "monthly_expenses",
      category: "支出成本",
      question: "除了債務償還外，您每月的營業成本和生活費總共需要多少？",
      type: "number",
      unit: "元",
      placeholder: "請輸入金額",
      required: true,
    },
    {
      id: "emergency_fund",
      category: "財務狀況",
      question: "您目前有多少緊急預備金可以應對突發狀況？",
      type: "number",
      unit: "元",
      placeholder: "請輸入金額",
      required: true,
    },
  ]

  return questions
}

interface IntelligentQAEngineProps {
  financialData: string
  onComplete: (summary: FinancialSummary) => void
}

export default function IntelligentQAEngine({ financialData, onComplete }: IntelligentQAEngineProps) {
  const [questions] = useState<Question[]>(generateQuestions(financialData))
  const [answers, setAnswers] = useState<Answer[]>([])
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [summary, setSummary] = useState<FinancialSummary | null>(null)
  const [showSummary, setShowSummary] = useState(false)
  const [liveCalculation, setLiveCalculation] = useState<FinancialSummary | null>(null)
  const [showValidation, setShowValidation] = useState(false)
  const [userValidation, setUserValidation] = useState<"correct" | "incorrect" | null>(null)

  const currentQuestion = questions[currentQuestionIndex]
  const isLastQuestion = currentQuestionIndex === questions.length - 1
  const answeredCount = answers.length

  useEffect(() => {
    if (answers.length >= 2) {
      const calculated = calculateSummary(answers, false)
      setLiveCalculation(calculated)
    }
  }, [answers])

  const handleAnswer = (value: string) => {
    const newAnswer: Answer = {
      questionId: currentQuestion.id,
      value: value.trim(),
    }

    setAnswers((prev) => {
      const existing = prev.find((a) => a.questionId === currentQuestion.id)
      if (existing) {
        return prev.map((a) => (a.questionId === currentQuestion.id ? newAnswer : a))
      }
      return [...prev, newAnswer]
    })

    if (!isLastQuestion) {
      setCurrentQuestionIndex((prev) => prev + 1)
    } else {
      const finalSummary = calculateSummary(
        [...answers.filter((a) => a.questionId !== currentQuestion.id), newAnswer],
        true,
      )
      setSummary(finalSummary)
      setShowSummary(true)
      setShowValidation(true)
    }
  }

  const calculateSummary = (allAnswers: Answer[], isFinal = false): FinancialSummary => {
    const monthlyRevenue =
      extractNumber(allAnswers.find((a) => a.questionId === "monthly_revenue_detail")?.value) || 120000
    const totalDebtPayment = extractNumber(allAnswers.find((a) => a.questionId === "total_debt_burden")?.value) || 45000
    const monthlyExpenses = extractNumber(allAnswers.find((a) => a.questionId === "monthly_expenses")?.value) || 80000
    const emergencyFund = extractNumber(allAnswers.find((a) => a.questionId === "emergency_fund")?.value) || 10000

    const totalIncome = monthlyRevenue
    const totalExpenses = totalDebtPayment + monthlyExpenses
    const netCashFlow = totalIncome - totalExpenses

    const debtBurdenRatio = Math.round((totalDebtPayment / totalIncome) * 100)

    const riskReasons: string[] = []
    const recommendations: string[] = []
    let riskLevel: "low" | "medium" | "high" = "low"

    // 債務負擔比例分析
    if (debtBurdenRatio > 40) {
      riskLevel = "high"
      riskReasons.push(`債務負擔比例過高 (${debtBurdenRatio}%)，超過收入的40%，嚴重影響財務彈性`)
      recommendations.push("立即制定債務整合計劃，優先償還高利率債務")
    } else if (debtBurdenRatio > 30) {
      riskLevel = riskLevel === "high" ? "high" : "medium"
      riskReasons.push(`債務負擔比例偏高 (${debtBurdenRatio}%)，建議控制在30%以下`)
      recommendations.push("考慮增加收入來源或降低非必要支出")
    }

    // 現金流分析
    if (netCashFlow < 5000) {
      riskLevel = "high"
      riskReasons.push(`月現金流過低 (${netCashFlow.toLocaleString()}元)，缺乏應對突發狀況的能力`)
      recommendations.push("緊急檢視支出結構，削減非必要開銷")
    } else if (netCashFlow < 15000) {
      riskLevel = riskLevel === "high" ? "high" : "medium"
      riskReasons.push(`月現金流偏低 (${netCashFlow.toLocaleString()}元)，建議提升至15,000元以上`)
      recommendations.push("建立穩定的儲蓄計劃，逐步增加現金流")
    }

    // 緊急預備金分析
    if (emergencyFund < 20000) {
      riskLevel = "high"
      riskReasons.push(`緊急預備金嚴重不足 (${emergencyFund.toLocaleString()}元)，無法應對3個月基本開銷`)
      recommendations.push("優先建立至少3-6個月生活費的緊急預備金")
    } else if (emergencyFund < 50000) {
      riskLevel = riskLevel === "high" ? "high" : "medium"
      riskReasons.push(`緊急預備金不足 (${emergencyFund.toLocaleString()}元)，建議增加至50,000元以上`)
      recommendations.push("持續累積緊急預備金至理想水準")
    }

    // 收入穩定性分析
    if (monthlyRevenue < 100000) {
      riskLevel = riskLevel === "high" ? "high" : "medium"
      riskReasons.push("月收入相對較低，抗風險能力有限")
      recommendations.push("積極尋找增加收入的機會，提升財務安全性")
    }

    // 如果沒有風險因子，給予正面評價
    if (riskReasons.length === 0) {
      riskReasons.push("財務狀況良好，各項指標均在合理範圍內")
      recommendations.push("持續維持良好的財務習慣，定期檢視財務狀況")
    }

    const calculatedSummary: FinancialSummary = {
      totalIncome: Math.round(totalIncome),
      totalExpenses: Math.round(totalExpenses),
      netCashFlow: Math.round(netCashFlow),
      debtBurden: debtBurdenRatio,
      riskLevel,
      riskReasons,
      recommendations,
    }

    return calculatedSummary
  }

  const extractNumber = (text?: string): number => {
    if (!text) return 0
    const matches = text.match(/\d+/g)
    return matches ? Number.parseInt(matches[0]) : 0
  }

  const handleEditAnswer = (questionId: string) => {
    setAnswers((prev) => prev.map((a) => (a.questionId === questionId ? { ...a, isEditing: true } : a)))
  }

  const handleSaveEdit = (questionId: string, newValue: string) => {
    setAnswers((prev) =>
      prev.map((a) => (a.questionId === questionId ? { ...a, value: newValue, isEditing: false } : a)),
    )

    if (showSummary) {
      const newSummary = calculateSummary(
        answers.map((a) => (a.questionId === questionId ? { ...a, value: newValue } : a)),
        true,
      )
      setSummary(newSummary)
    }
  }

  const handleValidation = (isCorrect: boolean) => {
    setUserValidation(isCorrect ? "correct" : "incorrect")
    if (isCorrect && summary) {
      onComplete(summary)
    }
  }

  const handleRecalculate = () => {
    if (answers.length > 0) {
      const newSummary = calculateSummary(answers, true)
      setSummary(newSummary)
      setUserValidation(null)
    }
  }

  const handleComplete = () => {
    // Placeholder for handleComplete function
  }

  const handlePrevious = () => {
    setCurrentQuestionIndex((prev) => prev - 1)
  }

  if (showSummary && summary) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="text-center space-y-4">
            <div className="flex items-center justify-center gap-3 mb-4">
              <CheckCircle className="w-8 h-8 text-accent" />
              <h1 className="text-4xl font-bold text-foreground">財務分析完成</h1>
            </div>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              基於您的回答，我們已完成月現金流分析
            </p>
          </div>

          <div className="flex justify-center space-x-4">
            <Badge variant="outline" className="px-4 py-2">
              階段一：財務資料輸入
            </Badge>
            <Badge variant="outline" className="px-4 py-2">
              階段二：AI分析
            </Badge>
            <Badge variant="default" className="px-4 py-2">
              階段三：智能問答
            </Badge>
          </div>

          <Card className="shadow-lg">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-2xl flex items-center gap-2">
                  <TrendingUp className="w-6 h-6" />
                  月現金流分析結果
                </CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleRecalculate}
                  className="flex items-center gap-2 bg-transparent"
                >
                  <RefreshCw className="w-4 h-4" />
                  重新計算
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-3 gap-6">
                <div className="bg-chart-1/10 border border-chart-1/20 rounded-lg p-4">
                  <h3 className="font-semibold text-chart-1 mb-2">總收入</h3>
                  <p className="text-2xl font-bold">{summary.totalIncome.toLocaleString()}元</p>
                </div>
                <div className="bg-chart-2/10 border border-chart-2/20 rounded-lg p-4">
                  <h3 className="font-semibold text-chart-2 mb-2">總支出</h3>
                  <p className="text-2xl font-bold">{summary.totalExpenses.toLocaleString()}元</p>
                </div>
                <div
                  className={`border rounded-lg p-4 ${
                    summary.netCashFlow >= 0
                      ? "bg-chart-1/10 border-chart-1/20"
                      : "bg-destructive/10 border-destructive/20"
                  }`}
                >
                  <h3
                    className={`font-semibold mb-2 ${summary.netCashFlow >= 0 ? "text-chart-1" : "text-destructive"}`}
                  >
                    淨現金流
                  </h3>
                  <p className="text-2xl font-bold">
                    {summary.netCashFlow >= 0 ? "+" : ""}
                    {summary.netCashFlow.toLocaleString()}元
                  </p>
                </div>
              </div>

              <div className="bg-muted/50 rounded-lg p-6">
                <h4 className="font-semibold mb-4 flex items-center gap-2">
                  <AlertCircle className="w-5 h-5" />
                  風險評估
                </h4>
                <div className="grid md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">債務負擔比例</p>
                    <p className="text-lg font-semibold">{summary.debtBurden}%</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">風險等級</p>
                    <Badge
                      variant={
                        summary.riskLevel === "high"
                          ? "destructive"
                          : summary.riskLevel === "medium"
                            ? "secondary"
                            : "default"
                      }
                    >
                      {summary.riskLevel === "high" ? "高風險" : summary.riskLevel === "medium" ? "中等風險" : "低風險"}
                    </Badge>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <h5 className="font-medium mb-2 text-sm">風險分析原因：</h5>
                    <ul className="space-y-1">
                      {summary.riskReasons.map((reason, index) => (
                        <li key={index} className="text-sm text-muted-foreground flex items-start gap-2">
                          <span className="text-destructive mt-1">•</span>
                          <span>{reason}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h5 className="font-medium mb-2 text-sm">改善建議：</h5>
                    <ul className="space-y-1">
                      {summary.recommendations.map((recommendation, index) => (
                        <li key={index} className="text-sm text-muted-foreground flex items-start gap-2">
                          <span className="text-chart-1 mt-1">•</span>
                          <span>{recommendation}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {showValidation && userValidation === null && (
                <Card className="bg-accent/5 border-accent/20">
                  <CardHeader>
                    <CardTitle className="text-lg text-accent">計算結果驗證</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm">
                      根據您提供的資訊，我們計算出您的月淨現金流為
                      <span
                        className={`font-bold mx-1 ${summary.netCashFlow >= 0 ? "text-chart-1" : "text-destructive"}`}
                      >
                        {summary.netCashFlow >= 0 ? "+" : ""}
                        {summary.netCashFlow.toLocaleString()}元
                      </span>
                      ，這個結果與您的實際感受是否一致？
                    </p>
                    <div className="flex gap-3">
                      <Button onClick={() => handleValidation(true)} className="flex-1">
                        是的，很準確
                      </Button>
                      <Button onClick={() => handleValidation(false)} variant="outline" className="flex-1">
                        不太準確，需要調整
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}

              {userValidation === "incorrect" && (
                <div className="bg-muted/50 rounded-lg p-4">
                  <p className="text-sm text-muted-foreground mb-3">請檢查並編輯您的回答，系統將自動重新計算結果。</p>
                  <Button onClick={() => setUserValidation(null)} variant="outline" size="sm">
                    重新驗證
                  </Button>
                </div>
              )}

              {userValidation === "correct" && (
                <Button onClick={handleComplete} size="lg" className="w-full">
                  查看詳細建議
                </Button>
              )}

              {userValidation === null && !showValidation && (
                <Button onClick={handleComplete} size="lg" className="w-full">
                  查看詳細建議
                </Button>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-xl">問答回顧與編輯</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {questions.map((question, index) => {
                  const answer = answers.find((a) => a.questionId === question.id)
                  if (!answer) return null

                  return (
                    <div key={question.id} className="border rounded-lg p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <Badge variant="outline" className="mb-2">
                            {question.category}
                          </Badge>
                          <p className="font-medium mb-2">{question.question}</p>
                          {answer.isEditing ? (
                            <div className="space-y-2">
                              <Textarea
                                defaultValue={answer.value}
                                className="min-h-[80px]"
                                onKeyDown={(e) => {
                                  if (e.key === "Enter" && !e.shiftKey) {
                                    e.preventDefault()
                                    handleSaveEdit(question.id, e.currentTarget.value)
                                  }
                                }}
                              />
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  onClick={(e) => {
                                    const textarea = e.currentTarget.parentElement
                                      ?.previousElementSibling as HTMLTextAreaElement
                                    handleSaveEdit(question.id, textarea.value)
                                  }}
                                >
                                  儲存
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() =>
                                    setAnswers((prev) =>
                                      prev.map((a) => (a.questionId === question.id ? { ...a, isEditing: false } : a)),
                                    )
                                  }
                                >
                                  取消
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <p className="text-muted-foreground bg-muted/50 p-3 rounded">{answer.value}</p>
                          )}
                        </div>
                        {!answer.isEditing && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEditAnswer(question.id)}
                            className="flex items-center gap-1"
                          >
                            <Edit3 className="w-4 h-4" />
                            編輯
                          </Button>
                        )}
                      </div>
                    </div>
                  )
                })}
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
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center gap-3 mb-4">
            <MessageCircle className="w-8 h-8 text-accent" />
            <h1 className="text-4xl font-bold text-foreground">智能財務問答</h1>
          </div>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            AI將根據您的財務資料提出關鍵問題，幫助完善現金流分析
          </p>
        </div>

        <div className="flex justify-center space-x-4">
          <Badge variant="outline" className="px-4 py-2">
            階段一：財務資料輸入
          </Badge>
          <Badge variant="outline" className="px-4 py-2">
            階段二：AI分析
          </Badge>
          <Badge variant="default" className="px-4 py-2">
            階段三：智能問答
          </Badge>
        </div>

        <div className="text-center">
          <p className="text-sm text-muted-foreground mb-2">
            問題進度：{answeredCount} / {questions.length}
          </p>
          <div className="w-full bg-muted rounded-full h-2">
            <div
              className="bg-accent h-2 rounded-full transition-all duration-300"
              style={{ width: `${(answeredCount / questions.length) * 100}%` }}
            />
          </div>
        </div>

        {liveCalculation && answeredCount >= 2 && (
          <Card className="bg-accent/5 border-accent/20">
            <CardHeader>
              <CardTitle className="text-lg text-accent flex items-center gap-2">
                <Calculator className="w-5 h-5" />
                即時計算預覽
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-sm text-muted-foreground">預估收入</p>
                  <p className="font-semibold">{liveCalculation.totalIncome.toLocaleString()}元</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">預估支出</p>
                  <p className="font-semibold">{liveCalculation.totalExpenses.toLocaleString()}元</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">預估現金流</p>
                  <p
                    className={`font-semibold ${liveCalculation.netCashFlow >= 0 ? "text-chart-1" : "text-destructive"}`}
                  >
                    {liveCalculation.netCashFlow >= 0 ? "+" : ""}
                    {liveCalculation.netCashFlow.toLocaleString()}元
                  </p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-2 text-center">
                *基於目前回答的預估結果，完成所有問題後將進行最終計算
              </p>
            </CardContent>
          </Card>
        )}

        <Card className="shadow-lg">
          <CardHeader>
            <div className="flex items-center justify-between">
              <Badge variant="secondary">{currentQuestion.category}</Badge>
              <span className="text-sm text-muted-foreground">
                {currentQuestionIndex + 1} / {questions.length}
              </span>
            </div>
            <CardTitle className="text-xl leading-relaxed">{currentQuestion.question}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <QuestionInput
              question={currentQuestion}
              onAnswer={handleAnswer}
              existingAnswer={answers.find((a) => a.questionId === currentQuestion.id)?.value}
            />

            <div className="flex justify-between pt-4">
              <Button variant="outline" onClick={handlePrevious} disabled={currentQuestionIndex === 0}>
                上一題
              </Button>
              <div className="text-sm text-muted-foreground">
                {isLastQuestion ? "完成後將生成財務分析" : "回答後自動進入下一題"}
              </div>
            </div>
          </CardContent>
        </Card>

        {answers.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">已回答問題</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {questions.map((question, index) => {
                  const answer = answers.find((a) => a.questionId === question.id)
                  if (!answer) return null

                  return (
                    <div key={question.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div className="flex-1">
                        <Badge variant="outline" className="mb-1 text-xs">
                          {question.category}
                        </Badge>
                        <p className="text-sm font-medium mb-1">{question.question}</p>
                        <p className="text-sm text-muted-foreground">{answer.value}</p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setCurrentQuestionIndex(questions.findIndex((q) => q.id === answer.questionId))}
                        className="ml-2"
                      >
                        <Edit3 className="w-4 h-4" />
                      </Button>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}

interface QuestionInputProps {
  question: Question
  onAnswer: (value: string) => void
  existingAnswer?: string
}

function QuestionInput({ question, onAnswer, existingAnswer }: QuestionInputProps) {
  const [value, setValue] = useState(existingAnswer || "")

  const handleSubmit = () => {
    if (value.trim()) {
      onAnswer(value)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  if (question.type === "number") {
    return (
      <div className="space-y-3">
        <div className="flex gap-2">
          <Input
            type="number"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={question.placeholder}
            className="flex-1"
            onKeyPress={handleKeyPress}
          />
          {question.unit && (
            <div className="flex items-center px-3 bg-muted rounded-md">
              <span className="text-sm text-muted-foreground">{question.unit}</span>
            </div>
          )}
        </div>
        <Button onClick={handleSubmit} disabled={!value.trim()} className="w-full">
          確認回答
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <Textarea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={question.placeholder}
        className="min-h-[100px]"
        onKeyPress={handleKeyPress}
      />
      <Button onClick={handleSubmit} disabled={!value.trim()} className="w-full">
        確認回答
      </Button>
    </div>
  )
}

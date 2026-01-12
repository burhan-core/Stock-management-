"use client"

import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend } from "recharts"
import { useStock } from "@/lib/stock-context"
import { useMemo } from "react"

export function OverviewChart() {
  const { salesOrders, purchaseOrders } = useStock()

  const chartData = useMemo(() => {
    // Get last 12 months
    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ]

    const now = new Date()
    const currentMonth = now.getMonth()
    const currentYear = now.getFullYear()

    // Initialize data for last 12 months
    const data = Array.from({ length: 12 }, (_, index) => {
      const monthOffset = 11 - index
      const date = new Date(currentYear, currentMonth - monthOffset, 1)
      const monthName = months[date.getMonth()]
      return {
        name: monthName,
        sales: 0,
        purchases: 0,
        month: date.getMonth(),
        year: date.getFullYear(),
      }
    })

    // Aggregate sales by month
    salesOrders
      .filter((order) => order.status !== "Cancelled")
      .forEach((order) => {
        const orderDate = new Date(order.date)
        const orderMonth = orderDate.getMonth()
        const orderYear = orderDate.getFullYear()

        const dataIndex = data.findIndex((d) => d.month === orderMonth && d.year === orderYear)
        if (dataIndex >= 0) {
          data[dataIndex].sales += order.total
        }
      })

    // Aggregate purchases by month
    purchaseOrders
      .filter((order) => order.status === "Received")
      .forEach((order) => {
        const orderDate = new Date(order.date)
        const orderMonth = orderDate.getMonth()
        const orderYear = orderDate.getFullYear()

        const dataIndex = data.findIndex((d) => d.month === orderMonth && d.year === orderYear)
        if (dataIndex >= 0) {
          data[dataIndex].purchases += order.total
        }
      })

    return data
  }, [salesOrders, purchaseOrders])

  return (
    <ResponsiveContainer width="100%" height={350}>
      <BarChart data={chartData}>
        <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
        <YAxis
          stroke="#888888"
          fontSize={12}
          tickLine={false}
          axisLine={false}
          tickFormatter={(value) => `$${value}`}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: "#18181b",
            borderColor: "#27272a",
            borderRadius: "8px",
            color: "#e1e1e6",
          }}
          cursor={{ fill: "#27272a" }}
          formatter={(value: number) => `$${value.toFixed(2)}`}
        />
        <Legend />
        <Bar dataKey="sales" fill="currentColor" radius={[4, 4, 0, 0]} className="fill-primary" name="Sales" />
        <Bar
          dataKey="purchases"
          fill="currentColor"
          radius={[4, 4, 0, 0]}
          className="fill-purple-500"
          name="Purchases"
        />
      </BarChart>
    </ResponsiveContainer>
  )
}

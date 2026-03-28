"use client";
import { useEffect, useRef } from "react";
import { createChart, ColorType, IChartApi, ISeriesApi, CandlestickData } from "lightweight-charts";
import type { OHLCVPoint } from "@/lib/api/coingecko";
import type { PredictionResult } from "@/lib/prediction/engine";

interface Props {
    data: OHLCVPoint[];
    prediction?: PredictionResult;
    height?: number;
}

export default function CandlestickChart({ data, prediction, height = 420 }: Props) {
    const containerRef = useRef<HTMLDivElement>(null);
    const chartRef = useRef<IChartApi | null>(null);
    const candleSeriesRef = useRef<ISeriesApi<"Candlestick"> | null>(null);

    useEffect(() => {
        if (!containerRef.current || data.length === 0) return;

        const chart = createChart(containerRef.current, {
            layout: {
                background: { type: ColorType.Solid, color: "#131b2e" },
                textColor: "#c6c6cd",
            },
            grid: {
                vertLines: { color: "rgba(69,70,77,0.2)" },
                horzLines: { color: "rgba(69,70,77,0.2)" },
            },
            crosshair: {
                vertLine: { color: "#4edea3", width: 1, style: 2, labelBackgroundColor: "#4edea3" },
                horzLine: { color: "#4edea3", width: 1, style: 2, labelBackgroundColor: "#4edea3" },
            },
            rightPriceScale: {
                borderColor: "rgba(69,70,77,0.3)",
                textColor: "#c6c6cd",
            },
            timeScale: {
                borderColor: "rgba(69,70,77,0.3)",
                textColor: "#c6c6cd",
                timeVisible: true,
            },
            height,
        });
        chartRef.current = chart;

        // Candlestick series
        const candleSeries = chart.addCandlestickSeries({
            upColor: "#4edea3",
            downColor: "#ffb4ab",
            borderUpColor: "#4edea3",
            borderDownColor: "#ffb4ab",
            wickUpColor: "#4edea3",
            wickDownColor: "#ffb4ab",
        });
        candleSeriesRef.current = candleSeries;

        const sortedData = [...data].sort((a, b) => a.time - b.time);
        const chartData: CandlestickData[] = sortedData.map((d) => ({
            time: d.time as any,
            open: d.open,
            high: d.high,
            low: d.low,
            close: d.close,
        }));
        candleSeries.setData(chartData);

        // Prediction band overlay
        if (prediction && sortedData.length > 0) {
            const lastTime = sortedData[sortedData.length - 1].time;
            const lastClose = sortedData[sortedData.length - 1].close;
            const horizonSecs = {
                "1h": 3600,
                "24h": 86400,
                "7d": 604800,
                "30d": 2592000,
            }[prediction.horizon] || 86400;

            const futureTime = lastTime + horizonSecs;

            // Upper band
            const upperSeries = chart.addLineSeries({
                color: "rgba(78,222,163,0.5)",
                lineWidth: 1,
                lineStyle: 2,
                title: "Upper Band",
            });
            upperSeries.setData([
                { time: lastTime as any, value: lastClose },
                { time: futureTime as any, value: prediction.upperBand },
            ]);

            // Lower band
            const lowerSeries = chart.addLineSeries({
                color: "rgba(255,180,171,0.5)",
                lineWidth: 1,
                lineStyle: 2,
                title: "Lower Band",
            });
            lowerSeries.setData([
                { time: lastTime as any, value: lastClose },
                { time: futureTime as any, value: prediction.lowerBand },
            ]);

            // Target line
            const targetSeries = chart.addLineSeries({
                color: "#4edea3",
                lineWidth: 2,
                title: "AI Target",
            });
            targetSeries.setData([
                { time: lastTime as any, value: lastClose },
                { time: futureTime as any, value: prediction.targetPrice },
            ]);
        }

        chart.timeScale().fitContent();

        const handleResize = () => {
            if (containerRef.current) {
                chart.applyOptions({ width: containerRef.current.clientWidth });
            }
        };
        window.addEventListener("resize", handleResize);

        return () => {
            window.removeEventListener("resize", handleResize);
            chart.remove();
        };
    }, [data, prediction, height]);

    if (data.length === 0) {
        return (
            <div
                className="flex items-center justify-center rounded-lg"
                style={{ height, background: "#131b2e" }}
            >
                <div className="text-center">
                    <div className="skeleton w-48 h-4 mx-auto mb-3" />
                    <div className="skeleton w-32 h-4 mx-auto" />
                </div>
            </div>
        );
    }

    return <div ref={containerRef} style={{ width: "100%", height }} />;
}

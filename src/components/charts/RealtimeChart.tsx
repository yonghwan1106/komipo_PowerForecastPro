import React, { useEffect, useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ChartOptions,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { RealtimeData } from '../../types';
import { useAppStore } from '../../stores/useAppStore';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface RealtimeChartProps {
  height?: number;
  showPrediction?: boolean;
}

const RealtimeChart: React.FC<RealtimeChartProps> = ({ 
  height = 300, 
  showPrediction = false 
}) => {
  const { historicalData, predictions } = useAppStore();
  const [chartData, setChartData] = useState<any>(null);

  useEffect(() => {
    if (!historicalData.length) return;

    const labels = historicalData.map(data => {
      const time = new Date(data.timestamp);
      return time.toLocaleTimeString('ko-KR', { 
        hour: '2-digit', 
        minute: '2-digit' 
      });
    });

    const usageData = historicalData.map(data => data.totalUsage);
    
    // 예측 데이터 추가 (옵션)
    let predictionLabels: string[] = [];
    let predictionData: number[] = [];
    let predictionUpperBound: number[] = [];
    let predictionLowerBound: number[] = [];
    
    if (showPrediction && predictions.length > 0) {
      predictionLabels = predictions.slice(0, 12).map(pred => {
        const time = new Date(pred.timestamp);
        return time.toLocaleTimeString('ko-KR', { 
          hour: '2-digit', 
          minute: '2-digit' 
        });
      });
      
      predictionData = predictions.slice(0, 12).map(pred => pred.predictedUsage);
      predictionUpperBound = predictions.slice(0, 12).map(pred => pred.upperBound);
      predictionLowerBound = predictions.slice(0, 12).map(pred => pred.lowerBound);
    }

    const data = {
      labels: [...labels, ...predictionLabels],
      datasets: [
        {
          label: '실시간 전력 사용량',
          data: [...usageData, ...Array(predictionLabels.length).fill(null)],
          borderColor: 'rgb(59, 130, 246)',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          fill: true,
          tension: 0.3,
          pointRadius: 4,
          pointHoverRadius: 6,
          borderWidth: 2,
        },
        ...(showPrediction ? [
          {
            label: '예측 수요',
            data: [...Array(labels.length).fill(null), ...predictionData],
            borderColor: 'rgb(16, 185, 129)',
            backgroundColor: 'rgba(16, 185, 129, 0.1)',
            fill: false,
            borderDash: [5, 5],
            tension: 0.3,
            pointRadius: 3,
            pointHoverRadius: 5,
            borderWidth: 2,
          },
          {
            label: '예측 상한',
            data: [...Array(labels.length).fill(null), ...predictionUpperBound],
            borderColor: 'rgba(16, 185, 129, 0.3)',
            backgroundColor: 'rgba(16, 185, 129, 0.05)',
            fill: '+1',
            pointRadius: 0,
            borderWidth: 1,
          },
          {
            label: '예측 하한',
            data: [...Array(labels.length).fill(null), ...predictionLowerBound],
            borderColor: 'rgba(16, 185, 129, 0.3)',
            backgroundColor: 'rgba(16, 185, 129, 0.05)',
            fill: false,
            pointRadius: 0,
            borderWidth: 1,
          }
        ] : [])
      ]
    };

    setChartData(data);
  }, [historicalData, predictions, showPrediction]);

  const options: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index' as const,
      intersect: false,
    },
    plugins: {
      title: {
        display: true,
        text: '실시간 전력 수요 추이',
        font: {
          size: 16,
          weight: 'bold'
        }
      },
      legend: {
        position: 'top' as const,
        labels: {
          filter: (legendItem) => {
            return !legendItem.text?.includes('상한') && !legendItem.text?.includes('하한');
          }
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: 'white',
        bodyColor: 'white',
        borderColor: 'rgba(59, 130, 246, 0.5)',
        borderWidth: 1,
        callbacks: {
          label: function(context) {
            const label = context.dataset.label || '';
            const value = context.parsed.y;
            return `${label}: ${value?.toLocaleString()} MW`;
          }
        }
      }
    },
    scales: {
      x: {
        display: true,
        title: {
          display: true,
          text: '시간',
          font: {
            weight: 'bold'
          }
        },
        grid: {
          color: 'rgba(0, 0, 0, 0.1)',
        }
      },
      y: {
        display: true,
        title: {
          display: true,
          text: '전력 사용량 (MW)',
          font: {
            weight: 'bold'
          }
        },
        grid: {
          color: 'rgba(0, 0, 0, 0.1)',
        },
        ticks: {
          callback: function(value) {
            return `${Number(value).toLocaleString()} MW`;
          }
        }
      }
    },
    elements: {
      point: {
        hoverBackgroundColor: 'rgba(59, 130, 246, 0.8)',
        hoverBorderColor: 'white',
        hoverBorderWidth: 2
      }
    }
  };

  if (!chartData) {
    return (
      <div className="flex items-center justify-center" style={{ height: height }}>
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  return (
    <div style={{ height: height }}>
      <Line data={chartData} options={options} />
    </div>
  );
};

export default RealtimeChart;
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

interface PredictionChartProps {
  height?: number;
}

const PredictionChart: React.FC<PredictionChartProps> = ({ height = 400 }) => {
  const { predictions, selectedTimeRange } = useAppStore();
  const [chartData, setChartData] = useState<any>(null);

  useEffect(() => {
    if (!predictions.length) return;

    const labels = predictions.map(pred => {
      const date = new Date(pred.timestamp);
      if (selectedTimeRange === '3d') {
        return date.toLocaleDateString('ko-KR', { 
          month: 'short', 
          day: 'numeric',
          hour: '2-digit'
        });
      }
      return date.toLocaleTimeString('ko-KR', { 
        hour: '2-digit', 
        minute: '2-digit' 
      });
    });

    const predictionData = predictions.map(pred => pred.predictedUsage);
    const upperBoundData = predictions.map(pred => pred.upperBound);
    const lowerBoundData = predictions.map(pred => pred.lowerBound);
    const confidenceData = predictions.map(pred => pred.confidence * 100);

    const data = {
      labels,
      datasets: [
        {
          label: '예측 수요',
          data: predictionData,
          borderColor: 'rgb(16, 185, 129)',
          backgroundColor: 'rgba(16, 185, 129, 0.1)',
          fill: false,
          tension: 0.3,
          pointRadius: 3,
          pointHoverRadius: 6,
          borderWidth: 2,
        },
        {
          label: '신뢰구간 상한',
          data: upperBoundData,
          borderColor: 'rgba(16, 185, 129, 0.4)',
          backgroundColor: 'rgba(16, 185, 129, 0.1)',
          fill: '+1',
          pointRadius: 0,
          borderWidth: 1,
          tension: 0.3,
        },
        {
          label: '신뢰구간 하한',
          data: lowerBoundData,
          borderColor: 'rgba(16, 185, 129, 0.4)',
          backgroundColor: 'rgba(16, 185, 129, 0.1)',
          fill: false,
          pointRadius: 0,
          borderWidth: 1,
          tension: 0.3,
        }
      ]
    };

    setChartData(data);
  }, [predictions, selectedTimeRange]);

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
        text: `전력 수요 예측 (${selectedTimeRange})`,
        font: {
          size: 16,
          weight: 'bold'
        }
      },
      legend: {
        position: 'top' as const,
        labels: {
          filter: (legendItem) => {
            return legendItem.text === '예측 수요';
          }
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: 'white',
        bodyColor: 'white',
        borderColor: 'rgba(16, 185, 129, 0.5)',
        borderWidth: 1,
        callbacks: {
          label: function(context) {
            const label = context.dataset.label || '';
            const value = context.parsed.y;
            
            if (label === '예측 수요') {
              const confidence = predictions[context.dataIndex]?.confidence * 100;
              return [
                `${label}: ${value?.toLocaleString()} MW`,
                `신뢰도: ${confidence?.toFixed(1)}%`
              ];
            }
            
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

export default PredictionChart;
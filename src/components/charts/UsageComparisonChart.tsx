import React, { useEffect, useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ChartOptions
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { useAppStore } from '../../stores/useAppStore';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface UsageComparisonChartProps {
  height?: number;
}

const UsageComparisonChart: React.FC<UsageComparisonChartProps> = ({ height = 350 }) => {
  const { realtimeData } = useAppStore();
  const [chartData, setChartData] = useState<any>(null);

  useEffect(() => {
    if (!realtimeData) return;

    const sortedRegions = [...realtimeData.regions]
      .sort((a, b) => b.currentUsage - a.currentUsage)
      .slice(0, 10);

    const labels = sortedRegions.map(region => region.name);
    const usageData = sortedRegions.map(region => region.currentUsage);
    const capacityData = sortedRegions.map(region => region.capacity);
    const utilizationData = sortedRegions.map(region => region.utilizationRate);

    const data = {
      labels,
      datasets: [
        {
          label: '현재 사용량',
          data: usageData,
          backgroundColor: 'rgba(59, 130, 246, 0.8)',
          borderColor: 'rgba(59, 130, 246, 1)',
          borderWidth: 1,
        },
        {
          label: '전체 용량',
          data: capacityData,
          backgroundColor: 'rgba(156, 163, 175, 0.5)',
          borderColor: 'rgba(156, 163, 175, 1)',
          borderWidth: 1,
        }
      ]
    };

    setChartData(data);
  }, [realtimeData]);

  const options: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      title: {
        display: true,
        text: '지역별 전력 사용량 비교',
        font: {
          size: 16,
          weight: 'bold'
        }
      },
      legend: {
        position: 'top' as const,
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
            if (label === '현재 사용량') {
              const regionIndex = context.dataIndex;
              const region = realtimeData?.regions.find((_, index) => 
                [...realtimeData.regions]
                  .sort((a, b) => b.currentUsage - a.currentUsage)
                  .slice(0, 10)[regionIndex] === realtimeData.regions[index]
              );
              return [
                `${label}: ${value?.toLocaleString()} MW`,
                `이용률: ${region?.utilizationRate}%`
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
          text: '지역',
          font: {
            weight: 'bold'
          }
        },
        ticks: {
          maxRotation: 45,
          minRotation: 0
        }
      },
      y: {
        display: true,
        title: {
          display: true,
          text: '전력량 (MW)',
          font: {
            weight: 'bold'
          }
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
      <Bar data={chartData} options={options} />
    </div>
  );
};

export default UsageComparisonChart;
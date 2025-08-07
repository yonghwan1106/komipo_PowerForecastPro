import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { useAppStore } from '../../stores/useAppStore';
import { Region } from '../../types';

interface KoreaMapProps {
  width?: number;
  height?: number;
  onRegionClick?: (region: Region) => void;
}

const KoreaMap: React.FC<KoreaMapProps> = ({ 
  width = 600, 
  height = 500, 
  onRegionClick 
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const { realtimeData, selectedRegion, setSelectedRegion } = useAppStore();
  const [tooltip, setTooltip] = useState<{
    show: boolean;
    x: number;
    y: number;
    region?: Region;
  }>({ show: false, x: 0, y: 0 });

  // 간단한 대한민국 지역 좌표 데이터 (실제로는 TopoJSON을 사용해야 함)
  const regionPaths = {
    'SEOUL': 'M250,200 L280,200 L280,230 L250,230 Z',
    'BUSAN': 'M350,350 L380,350 L380,380 L350,380 Z',
    'DAEGU': 'M320,300 L350,300 L350,330 L320,330 Z',
    'INCHEON': 'M230,180 L260,180 L260,210 L230,210 Z',
    'GWANGJU': 'M200,320 L230,320 L230,350 L200,350 Z',
    'DAEJEON': 'M250,270 L280,270 L280,300 L250,300 Z',
    'ULSAN': 'M360,320 L390,320 L390,350 L360,350 Z',
    'SEJONG': 'M240,280 L270,280 L270,310 L240,310 Z',
    'GYEONGGI': 'M200,150 L300,150 L300,250 L200,250 Z',
    'GANGWON': 'M300,100 L400,100 L400,200 L300,200 Z',
    'CHUNGBUK': 'M250,250 L320,250 L320,320 L250,320 Z',
    'CHUNGNAM': 'M180,250 L250,250 L250,320 L180,320 Z',
    'JEONBUK': 'M200,300 L270,300 L270,370 L200,370 Z',
    'JEONNAM': 'M150,350 L250,350 L250,420 L150,420 Z',
    'GYEONGBUK': 'M300,200 L400,200 L400,320 L300,320 Z',
    'GYEONGNAM': 'M280,320 L380,320 L380,400 L280,400 Z',
    'JEJU': 'M150,450 L200,450 L200,480 L150,480 Z'
  };

  const getColorScale = () => {
    if (!realtimeData) return d3.scaleSequential();
    
    const maxUsage = d3.max(realtimeData.regions, d => d.utilizationRate) || 100;
    return d3.scaleSequential(d3.interpolateYlOrRd)
      .domain([0, maxUsage]);
  };

  useEffect(() => {
    if (!svgRef.current || !realtimeData) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const colorScale = getColorScale();

    // 지역별 경로 그리기
    const regions = svg.selectAll('.region')
      .data(realtimeData.regions)
      .enter()
      .append('path')
      .attr('class', 'region')
      .attr('d', d => regionPaths[d.code as keyof typeof regionPaths] || '')
      .attr('fill', d => colorScale(d.utilizationRate))
      .attr('stroke', d => selectedRegion === d.code ? '#2563eb' : '#374151')
      .attr('stroke-width', d => selectedRegion === d.code ? 3 : 1)
      .style('cursor', 'pointer')
      .on('mouseover', function(event, d) {
        d3.select(this)
          .attr('stroke-width', 2)
          .attr('opacity', 0.8);
        
        setTooltip({
          show: true,
          x: event.pageX,
          y: event.pageY,
          region: d
        });
      })
      .on('mouseout', function(event, d) {
        d3.select(this)
          .attr('stroke-width', selectedRegion === d.code ? 3 : 1)
          .attr('opacity', 1);
        
        setTooltip({ show: false, x: 0, y: 0 });
      })
      .on('click', function(event, d) {
        setSelectedRegion(selectedRegion === d.code ? null : d.code);
        if (onRegionClick) onRegionClick(d);
      });

    // 지역명 라벨 추가
    const labels = svg.selectAll('.region-label')
      .data(realtimeData.regions)
      .enter()
      .append('text')
      .attr('class', 'region-label')
      .attr('x', d => {
        const path = regionPaths[d.code as keyof typeof regionPaths];
        if (path) {
          const match = path.match(/M(\d+),(\d+)/);
          return match ? parseInt(match[1]) + 15 : 0;
        }
        return 0;
      })
      .attr('y', d => {
        const path = regionPaths[d.code as keyof typeof regionPaths];
        if (path) {
          const match = path.match(/M(\d+),(\d+)/);
          return match ? parseInt(match[2]) + 15 : 0;
        }
        return 0;
      })
      .attr('text-anchor', 'middle')
      .attr('font-size', '10px')
      .attr('font-weight', 'bold')
      .attr('fill', '#374151')
      .text(d => d.name.replace(/특별시|광역시|특별자치시|특별자치도|도/g, ''));

  }, [realtimeData, selectedRegion, setSelectedRegion, onRegionClick]);

  return (
    <div className="relative">
      <svg
        ref={svgRef}
        width={width}
        height={height}
        className="border border-gray-200 rounded-lg bg-white"
      />
      
      {/* 범례 */}
      <div className="absolute top-4 right-4 bg-white p-4 rounded-lg shadow-lg border border-gray-200">
        <h4 className="text-sm font-semibold text-gray-700 mb-2">전력 이용률</h4>
        <div className="space-y-1 text-xs">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-yellow-200 rounded"></div>
            <span>0-40%</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-yellow-400 rounded"></div>
            <span>40-60%</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-orange-400 rounded"></div>
            <span>60-80%</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-red-500 rounded"></div>
            <span>80-100%</span>
          </div>
        </div>
      </div>

      {/* 툴팁 */}
      {tooltip.show && tooltip.region && (
        <div 
          className="absolute z-10 bg-black bg-opacity-90 text-white p-3 rounded-lg shadow-lg pointer-events-none"
          style={{ 
            left: tooltip.x + 10, 
            top: tooltip.y - 10,
            transform: 'translate(-50%, -100%)'
          }}
        >
          <div className="text-sm font-semibold">{tooltip.region.name}</div>
          <div className="text-xs space-y-1">
            <div>사용량: {tooltip.region.currentUsage.toLocaleString()} MW</div>
            <div>이용률: {tooltip.region.utilizationRate}%</div>
            <div>온도: {tooltip.region.temperature}°C</div>
            <div>날씨: {
              tooltip.region.weather === 'sunny' ? '맑음' :
              tooltip.region.weather === 'cloudy' ? '흐림' :
              tooltip.region.weather === 'rainy' ? '비' : '눈'
            }</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default KoreaMap;
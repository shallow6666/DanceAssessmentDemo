/**
 * Simple Chart Library - Fallback for when Chart.js CDN fails
 * Provides basic bar and line chart functionality using native Canvas API
 */

class SimpleChart {
  constructor(canvas, config) {
    // Support both canvas element and context (for compatibility)
    if (canvas.getContext) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
    } else {
      // If passed a context, get the canvas from it
      this.ctx = canvas;
      this.canvas = canvas.canvas;
    }

    this.config = config;
    this.type = config.type;
    this.data = config.data;
    this.options = config.options || {};

    // Set canvas size
    const parent = this.canvas.parentElement;
    this.canvas.width = parent.offsetWidth;
    this.canvas.height = parent.offsetHeight;

    this.draw();
  }

  destroy() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  draw() {
    const { width, height } = this.canvas;
    const padding = { top: 20, right: 20, bottom: 40, left: 60 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    // Clear canvas
    this.ctx.clearRect(0, 0, width, height);

    if (this.type === 'bar') {
      this.drawBarChart(padding, chartWidth, chartHeight);
    } else if (this.type === 'line') {
      this.drawLineChart(padding, chartWidth, chartHeight);
    }
  }

  drawBarChart(padding, chartWidth, chartHeight) {
    const { labels, datasets } = this.data;
    const values = datasets[0].data;
    const colors = datasets[0].backgroundColor || ['#165DFF', '#36BFFA', '#7B61FF', '#00F0FF', '#FF00C8'];

    const maxValue = Math.max(...values, 0.1);
    const barCount = values.length;
    const barWidth = (chartWidth / barCount) * 0.7;
    const gap = (chartWidth / barCount) * 0.3;

    // Draw Y-axis
    this.ctx.strokeStyle = '#e0e0e0';
    this.ctx.lineWidth = 1;
    this.ctx.beginPath();
    this.ctx.moveTo(padding.left, padding.top);
    this.ctx.lineTo(padding.left, padding.top + chartHeight);
    this.ctx.stroke();

    // Draw X-axis
    this.ctx.beginPath();
    this.ctx.moveTo(padding.left, padding.top + chartHeight);
    this.ctx.lineTo(padding.left + chartWidth, padding.top + chartHeight);
    this.ctx.stroke();

    // Draw Y-axis labels
    this.ctx.fillStyle = '#666';
    this.ctx.font = '12px sans-serif';
    this.ctx.textAlign = 'right';
    for (let i = 0; i <= 5; i++) {
      const y = padding.top + chartHeight - (chartHeight / 5) * i;
      const value = ((maxValue / 5) * i).toFixed(2);
      this.ctx.fillText(value, padding.left - 5, y + 4);

      // Grid line
      this.ctx.strokeStyle = '#f0f0f0';
      this.ctx.beginPath();
      this.ctx.moveTo(padding.left, y);
      this.ctx.lineTo(padding.left + chartWidth, y);
      this.ctx.stroke();
    }

    // Draw bars
    values.forEach((value, i) => {
      const x = padding.left + (chartWidth / barCount) * i + gap / 2;
      const barHeight = (value / maxValue) * chartHeight;
      const y = padding.top + chartHeight - barHeight;

      // Bar
      this.ctx.fillStyle = Array.isArray(colors) ? colors[i % colors.length] : colors;
      this.ctx.fillRect(x, y, barWidth, barHeight);

      // Label
      this.ctx.fillStyle = '#333';
      this.ctx.font = '11px sans-serif';
      this.ctx.textAlign = 'center';
      this.ctx.fillText(labels[i], x + barWidth / 2, padding.top + chartHeight + 20);
    });

    // Title
    if (datasets[0].label) {
      this.ctx.fillStyle = '#333';
      this.ctx.font = 'bold 14px sans-serif';
      this.ctx.textAlign = 'center';
      this.ctx.fillText(datasets[0].label, padding.left + chartWidth / 2, 15);
    }
  }

  drawLineChart(padding, chartWidth, chartHeight) {
    const { labels, datasets } = this.data;
    const values = datasets[0].data;
    const color = datasets[0].borderColor || '#7B61FF';
    const fillColor = datasets[0].backgroundColor || 'rgba(123, 97, 255, 0.1)';

    const maxValue = Math.max(...values, 0.1);
    const minValue = Math.min(...values, 0);
    const range = maxValue - minValue;
    const pointCount = values.length;

    // Draw axes
    this.ctx.strokeStyle = '#e0e0e0';
    this.ctx.lineWidth = 1;
    this.ctx.beginPath();
    this.ctx.moveTo(padding.left, padding.top);
    this.ctx.lineTo(padding.left, padding.top + chartHeight);
    this.ctx.lineTo(padding.left + chartWidth, padding.top + chartHeight);
    this.ctx.stroke();

    // Draw Y-axis labels and grid
    this.ctx.fillStyle = '#666';
    this.ctx.font = '12px sans-serif';
    this.ctx.textAlign = 'right';
    for (let i = 0; i <= 5; i++) {
      const y = padding.top + chartHeight - (chartHeight / 5) * i;
      const value = (minValue + (range / 5) * i).toFixed(2);
      this.ctx.fillText(value, padding.left - 5, y + 4);

      this.ctx.strokeStyle = '#f0f0f0';
      this.ctx.beginPath();
      this.ctx.moveTo(padding.left, y);
      this.ctx.lineTo(padding.left + chartWidth, y);
      this.ctx.stroke();
    }

    // Draw filled area
    if (datasets[0].fill) {
      this.ctx.fillStyle = fillColor;
      this.ctx.beginPath();
      this.ctx.moveTo(padding.left, padding.top + chartHeight);

      values.forEach((value, i) => {
        const x = padding.left + (chartWidth / (pointCount - 1)) * i;
        const y = padding.top + chartHeight - ((value - minValue) / range) * chartHeight;
        this.ctx.lineTo(x, y);
      });

      this.ctx.lineTo(padding.left + chartWidth, padding.top + chartHeight);
      this.ctx.closePath();
      this.ctx.fill();
    }

    // Draw line
    this.ctx.strokeStyle = color;
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();

    values.forEach((value, i) => {
      const x = padding.left + (chartWidth / (pointCount - 1)) * i;
      const y = padding.top + chartHeight - ((value - minValue) / range) * chartHeight;

      if (i === 0) {
        this.ctx.moveTo(x, y);
      } else {
        this.ctx.lineTo(x, y);
      }
    });

    this.ctx.stroke();

    // Draw points
    this.ctx.fillStyle = color;
    values.forEach((value, i) => {
      const x = padding.left + (chartWidth / (pointCount - 1)) * i;
      const y = padding.top + chartHeight - ((value - minValue) / range) * chartHeight;

      this.ctx.beginPath();
      this.ctx.arc(x, y, 3, 0, Math.PI * 2);
      this.ctx.fill();
    });

    // Title
    if (datasets[0].label) {
      this.ctx.fillStyle = '#333';
      this.ctx.font = 'bold 14px sans-serif';
      this.ctx.textAlign = 'center';
      this.ctx.fillText(datasets[0].label, padding.left + chartWidth / 2, 15);
    }
  }
}

// Make it globally available as Chart fallback
if (typeof Chart === 'undefined') {
  window.Chart = SimpleChart;
  console.log('Using SimpleChart fallback (Chart.js not loaded)');
}


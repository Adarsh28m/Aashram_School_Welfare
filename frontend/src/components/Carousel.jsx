import React, { useState } from 'react';
// ICON USED HERE: ChevronLeft, ChevronRight (Lucide icons for navigation)
import { ChevronLeft, ChevronRight } from 'lucide-react';

const Carousel = ({ items, renderItem, title }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  if (!items || items.length === 0) {
    return (
      <div className="glass-premium p-5 rounded-3xl text-center text-slate-500 text-xs font-semibold">
        No items available.
      </div>
    );
  }

  const nextSlide = () => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % items.length);
  };

  const prevSlide = () => {
    setCurrentIndex((prevIndex) => (prevIndex - 1 + items.length) % items.length);
  };

  return (
    <div className="glass-premium p-4 rounded-3xl border border-slate-200 shadow-sm bg-white position-relative w-100 overflow-hidden">
      <div className="d-flex justify-content-between align-items-center mb-3">
        {title && (
          <h4 className="text-xs font-bold text-slate-500 text-uppercase tracking-wider m-0">
            {title} ({currentIndex + 1} / {items.length})
          </h4>
        )}
        <div className="d-flex gap-1.5">
          <button
            onClick={prevSlide}
            className="btn btn-sm btn-light border border-slate-200 rounded-xl px-2 py-1 transition-all d-flex align-items-center justify-content-center"
            style={{ width: '32px', height: '32px' }}
          >
            {/* ICON USED HERE: ChevronLeft */}
            <ChevronLeft size={16} className="text-slate-600" />
          </button>
          <button
            onClick={nextSlide}
            className="btn btn-sm btn-light border border-slate-200 rounded-xl px-2 py-1 transition-all d-flex align-items-center justify-content-center"
            style={{ width: '32px', height: '32px' }}
          >
            {/* ICON USED HERE: ChevronRight */}
            <ChevronRight size={16} className="text-slate-600" />
          </button>
        </div>
      </div>

      <div className="position-relative overflow-hidden" style={{ minHeight: '100px' }}>
        <div 
          className="d-flex transition-all duration-300 ease-in-out" 
          style={{ 
            transform: `translateX(-${currentIndex * 100}%)`,
          }}
        >
          {items.map((item, idx) => (
            <div key={idx} className="w-100 flex-shrink-0" style={{ width: '100%' }}>
              {renderItem(item)}
            </div>
          ))}
        </div>
      </div>

      <div className="d-flex justify-content-center gap-1.5 mt-3">
        {items.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentIndex(idx)}
            className="border-0 p-0 transition-all"
            style={{
              width: idx === currentIndex ? '16px' : '6px',
              height: '6px',
              backgroundColor: idx === currentIndex ? '#4f46e5' : '#cbd5e1',
              borderRadius: '9999px',
            }}
          />
        ))}
      </div>
    </div>
  );
};

export default Carousel;

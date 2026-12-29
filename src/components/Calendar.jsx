import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getISODate } from '../utils/localStorage';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function Calendar({
  selectedDate,
  onSelectDate,
  doctorSchedule = {},
  doctorAppointments = [],
}) {
  const getInitialMonthYear = () => {
    if (selectedDate) {
      const [y, m] = selectedDate.split('-').map(Number);
      return { month: m - 1, year: y };
    }
    const now = new Date();
    return { month: now.getMonth(), year: now.getFullYear() };
  };

  const [viewMonth, setViewMonth] = useState(() => getInitialMonthYear().month);
  const [viewYear, setViewYear] = useState(() => getInitialMonthYear().year);

  const todayISO = getISODate();

  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const bookedCountByDate = useMemo(() => {
    const counts = {};
    doctorAppointments.forEach((appt) => {
      if (appt.status === 'Pending' || appt.status === 'Confirmed') {
        counts[appt.date] = (counts[appt.date] || 0) + 1;
      }
    });
    return counts;
  }, [doctorAppointments]);

  const calendarCells = useMemo(() => {
    const firstDayIndex = new Date(viewYear, viewMonth, 1).getDay();
    const totalDays = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells = [];

    for (let i = 0; i < firstDayIndex; i += 1) {
      cells.push({ empty: true, key: `empty-${i}` });
    }

    for (let day = 1; day <= totalDays; day += 1) {
      const iso = getISODate(new Date(viewYear, viewMonth, day));
      const info = doctorSchedule?.[iso];
      const bookedCount = bookedCountByDate[iso] || 0;

      let state = 'default';
      let tag = '';
      if (bookedCount > 0) {
        state = 'booked';
        tag = `${bookedCount} booked`;
      } else if (info?.status === 'available' && info?.slots?.length > 0) {
        state = 'available';
        tag = `${info.slots.length} slots`;
      } else if (info?.status === 'unavailable' || (info && info.slots?.length === 0)) {
        state = 'unavailable';
        tag = 'Off';
      }

      cells.push({
        empty: false,
        key: iso,
        day,
        iso,
        state,
        tag,
        bookedCount,
        isToday: iso === todayISO,
      });
    }

    return cells;
  }, [viewYear, viewMonth, doctorSchedule, bookedCountByDate, todayISO]);

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const goToday = () => {
    const now = new Date();
    setViewMonth(now.getMonth());
    setViewYear(now.getFullYear());
    onSelectDate?.(getISODate(now));
  };

  return (
    <div className="cs-card-static p-3 p-md-4">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
        <div>
          <h5 className="fw-bold mb-0">{monthLabel}</h5>
          <p className="text-muted small mb-0">Select any date to manage availability or slots</p>
        </div>

        <div className="d-flex align-items-center gap-2">
          <button type="button" className="btn btn-cs-outline py-1 px-3 small" onClick={goToday}>
            Today
          </button>
          <button
            type="button"
            className="btn btn-cs-outline p-2"
            onClick={goPrevMonth}
            aria-label="Previous month"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            className="btn btn-cs-outline p-2"
            onClick={goNextMonth}
            aria-label="Next month"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      <div className="cs-calendar-grid mb-1">
        {WEEKDAYS.map((wd) => (
          <div key={wd} className="cs-calendar-weekday">
            {wd}
          </div>
        ))}
      </div>

      <div className="cs-calendar-grid">
        {calendarCells.map((cell) => {
          if (cell.empty) {
            return <div key={cell.key} className="cs-calendar-day empty" />;
          }

          const stateClass = cell.state !== 'default' ? `state-${cell.state}` : '';
          const selectedClass = selectedDate === cell.iso ? 'selected' : '';
          const todayClass = cell.isToday ? 'today' : '';

          return (
            <button
              key={cell.key}
              type="button"
              onClick={() => onSelectDate?.(cell.iso)}
              className={`cs-calendar-day ${stateClass} ${selectedClass} ${todayClass}`}
            >
              <span className="cs-day-num">{cell.day}</span>
              {cell.tag && <span className="cs-day-tag">{cell.tag}</span>}
            </button>
          );
        })}
      </div>

      <div className="d-flex flex-wrap gap-3 mt-4 pt-3 border-top small text-secondary">
        <div className="d-flex align-items-center gap-2">
          <span
            style={{ width: 14, height: 14, borderRadius: 4, background: '#e7f8ef', border: '1.5px solid #6ee7b7' }}
          />
          <span>Available</span>
        </div>
        <div className="d-flex align-items-center gap-2">
          <span
            style={{ width: 14, height: 14, borderRadius: 4, background: '#fff1e5', border: '1.5px solid #fdba74' }}
          />
          <span>Booked</span>
        </div>
        <div className="d-flex align-items-center gap-2">
          <span
            style={{ width: 14, height: 14, borderRadius: 4, background: '#edf1f5', border: '1.5px solid #cbd5e1' }}
          />
          <span>Unavailable</span>
        </div>
        <div className="d-flex align-items-center gap-2">
          <span
            style={{ width: 14, height: 14, borderRadius: 4, background: '#ffffff', border: '1.5px solid #dce8f0' }}
          />
          <span>Not Configured</span>
        </div>
      </div>
    </div>
  );
}

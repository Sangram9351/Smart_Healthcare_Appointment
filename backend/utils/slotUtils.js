/**
 * Convert "HH:MM" time string to minutes since midnight
 */
const timeToMinutes = (timeStr) => {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
};

/**
 * Convert minutes since midnight to "HH:MM" time string
 */
const minutesToTime = (minutes) => {
  const hrs = Math.floor(minutes / 60).toString().padStart(2, '0');
  const mins = (minutes % 60).toString().padStart(2, '0');
  return `${hrs}:${mins}`;
};

/**
 * Check if two time ranges overlap
 * range1: { start: "HH:MM", end: "HH:MM" }
 * range2: { start: "HH:MM", end: "HH:MM" }
 */
const timeRangesOverlap = (range1, range2) => {
  const start1 = timeToMinutes(range1.start);
  const end1 = timeToMinutes(range1.end);
  const start2 = timeToMinutes(range2.start);
  const end2 = timeToMinutes(range2.end);

  return start1 < end2 && start2 < end1;
};

/**
 * Generate available time slots for a doctor on a given day
 * availability: { startTime, endTime, slotDuration }
 * bookedSlots: [{ startTime, endTime }]
 */
const generateSlots = (availability, bookedSlots = []) => {
  const slots = [];
  const start = timeToMinutes(availability.startTime);
  const end = timeToMinutes(availability.endTime);
  const duration = availability.slotDuration || 30;

  for (let current = start; current + duration <= end; current += duration) {
    const slotStart = minutesToTime(current);
    const slotEnd = minutesToTime(current + duration);

    const isBooked = bookedSlots.some(booked =>
      timeRangesOverlap(
        { start: slotStart, end: slotEnd },
        { start: booked.startTime, end: booked.endTime }
      )
    );

    slots.push({
      startTime: slotStart,
      endTime: slotEnd,
      available: !isBooked
    });
  }

  return slots;
};

/**
 * Get day name from a Date object
 */
const getDayName = (date) => {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return days[new Date(date).getDay()];
};

module.exports = {
  timeToMinutes,
  minutesToTime,
  timeRangesOverlap,
  generateSlots,
  getDayName
};

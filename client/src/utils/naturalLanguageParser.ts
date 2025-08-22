import { Todo } from '../types';

export interface ParsedTodo {
  title: string;
  dueDate?: string;
  priority: 'low' | 'medium' | 'high';
  tags: string[];
  description?: string;
}

// Priority keywords
const priorityKeywords = {
  high: ['urgent', 'important', 'critical', 'asap', 'high priority', 'high'],
  medium: ['medium priority', 'medium', 'normal'],
  low: ['low priority', 'low', 'maybe', 'when possible'],
};

// Time keywords
const timeKeywords = {
  today: ['today', 'tonight'],
  tomorrow: ['tomorrow', 'tmr'],
  thisWeek: ['this week', 'week'],
  nextWeek: ['next week'],
  monday: ['monday', 'mon'],
  tuesday: ['tuesday', 'tue'],
  wednesday: ['wednesday', 'wed'],
  thursday: ['thursday', 'thu'],
  friday: ['friday', 'fri'],
  saturday: ['saturday', 'sat'],
  sunday: ['sunday', 'sun'],
};

// Tag keywords
const tagKeywords = ['#', '@', 'tag:', 'tags:'];

export const parseNaturalLanguage = (input: string): ParsedTodo => {
  let text = input.trim();
  const result: ParsedTodo = {
    title: '',
    priority: 'medium',
    tags: [],
  };

  // Extract priority
  let foundPriority = false;
  for (const [priority, keywords] of Object.entries(priorityKeywords)) {
    for (const keyword of keywords) {
      const regex = new RegExp(`\\b${keyword}\\b`, 'gi');
      if (regex.test(text)) {
        result.priority = priority as 'low' | 'medium' | 'high';
        text = text.replace(regex, '').trim();
        foundPriority = true;
        break;
      }
    }
    if (foundPriority) break;
  }

  // Extract tags
  const tagRegex = /(#\w+|@\w+)/g;
  const tagMatches = text.match(tagRegex);
  if (tagMatches) {
    result.tags = tagMatches.map(tag => tag.substring(1)); // Remove # or @
    text = text.replace(tagRegex, '').trim();
  }

  // Extract explicit tag keywords
  const tagKeywordRegex = /(?:tag:|tags:)\s*([^,]+)/gi;
  const tagKeywordMatch = text.match(tagKeywordRegex);
  if (tagKeywordMatch) {
    const tags = tagKeywordMatch[0].replace(/(?:tag:|tags:)/gi, '').trim().split(',');
    result.tags.push(...tags.map(tag => tag.trim()));
    text = text.replace(tagKeywordRegex, '').trim();
  }

  // Extract dates and times
  const dueDate = extractDateTime(text);
  if (dueDate.date || dueDate.cleanedText !== text) {
    result.dueDate = dueDate.date;
    text = dueDate.cleanedText;
  }

  // What's left is the title
  result.title = text.trim() || 'New Todo';

  return result;
};

const extractDateTime = (text: string): { date?: string; cleanedText: string } => {
  let cleanedText = text;
  let extractedDate: Date | null = null;

  // Handle "today"
  if (/\btoday\b/gi.test(text)) {
    extractedDate = new Date();
    extractedDate.setHours(12, 0, 0, 0);
    cleanedText = cleanedText.replace(/\btoday\b/gi, '').trim();
  }

  // Handle "tomorrow"
  if (/\btomorrow\b|\btmr\b/gi.test(text)) {
    extractedDate = new Date();
    extractedDate.setDate(extractedDate.getDate() + 1);
    extractedDate.setHours(12, 0, 0, 0);
    cleanedText = cleanedText.replace(/\b(?:tomorrow|tmr)\b/gi, '').trim();
  }

  // Handle "this week"
  if (/\bthis week\b/gi.test(text)) {
    extractedDate = new Date();
    const daysUntilFriday = (5 - extractedDate.getDay() + 7) % 7;
    extractedDate.setDate(extractedDate.getDate() + daysUntilFriday);
    extractedDate.setHours(12, 0, 0, 0);
    cleanedText = cleanedText.replace(/\bthis week\b/gi, '').trim();
  }

  // Handle "next week"
  if (/\bnext week\b/gi.test(text)) {
    extractedDate = new Date();
    extractedDate.setDate(extractedDate.getDate() + 7);
    extractedDate.setHours(12, 0, 0, 0);
    cleanedText = cleanedText.replace(/\bnext week\b/gi, '').trim();
  }

  // Handle specific days of the week
  const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const dayAbbr = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  
  for (let i = 0; i < dayNames.length; i++) {
    const dayPattern = new RegExp(`\\b(?:${dayNames[i]}|${dayAbbr[i]})\\b`, 'gi');
    if (dayPattern.test(text)) {
      extractedDate = getNextWeekday(i);
      cleanedText = cleanedText.replace(dayPattern, '').trim();
      break;
    }
  }

  // Handle specific dates (MM/DD, MM/DD/YYYY, DD/MM, etc.)
  const dateRegex = /\b(\d{1,2})[\/\-](\d{1,2})(?:[\/\-](\d{2,4}))?\b/g;
  const dateMatch = text.match(dateRegex);
  if (dateMatch) {
    const dateParts = dateMatch[0].split(/[\/\-]/);
    const month = parseInt(dateParts[0]) - 1; // Month is 0-indexed
    const day = parseInt(dateParts[1]);
    const year = dateParts[2] ? parseInt(dateParts[2]) : new Date().getFullYear();
    
    extractedDate = new Date(year < 100 ? 2000 + year : year, month, day);
    extractedDate.setHours(12, 0, 0, 0);
    cleanedText = cleanedText.replace(dateRegex, '').trim();
  }

  // Handle time (HH:MM, H:MM AM/PM, etc.)
  const timeRegex = /\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\b/gi;
  const timeMatch = text.match(timeRegex);
  if (timeMatch && extractedDate) {
    const timeStr = timeMatch[0];
    const timeParts = timeStr.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i);
    if (timeParts) {
      let hours = parseInt(timeParts[1]);
      const minutes = timeParts[2] ? parseInt(timeParts[2]) : 0;
      const period = timeParts[3]?.toLowerCase();

      if (period === 'pm' && hours !== 12) {
        hours += 12;
      } else if (period === 'am' && hours === 12) {
        hours = 0;
      }

      extractedDate.setHours(hours, minutes, 0, 0);
      cleanedText = cleanedText.replace(timeRegex, '').trim();
    }
  }

  // Clean up extra whitespace
  cleanedText = cleanedText.replace(/\s+/g, ' ').trim();

  return {
    date: extractedDate?.toISOString(),
    cleanedText,
  };
};

const getNextWeekday = (targetDay: number): Date => {
  const today = new Date();
  const currentDay = today.getDay();
  let daysUntilTarget = targetDay - currentDay;
  
  if (daysUntilTarget <= 0) {
    daysUntilTarget += 7; // Next week
  }
  
  const result = new Date(today);
  result.setDate(today.getDate() + daysUntilTarget);
  result.setHours(12, 0, 0, 0);
  return result;
};

// Examples of what this parser can handle:
// "Meeting with John tomorrow at 2pm high priority"
// "Buy groceries today #shopping"
// "Call mom this weekend low priority"
// "Project deadline Friday 5pm urgent"
// "Dentist appointment 3/15 at 10:30am"
// "Review documents next week @work medium priority"
import * as XLSX from 'xlsx';
import { Flashcard, StudySet } from '../types';

export const parseFile = async (file: File): Promise<StudySet> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        
        // Convert to JSON
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];
        
        // Basic heuristic to find Term/Definition columns
        // Assuming standard format: [Term, Definition] or with headers
        
        const cards: Flashcard[] = [];
        
        // Skip header if it looks like a header (e.g., "Term", "Definition")
        let startIndex = 0;
        if (jsonData.length > 0) {
            const firstRow = jsonData[0].map(c => String(c).toLowerCase());
            if (firstRow.includes('term') || firstRow.includes('word') || firstRow.includes('front')) {
                startIndex = 1;
            }
        }

        for (let i = startIndex; i < jsonData.length; i++) {
            const row = jsonData[i];
            if (row.length >= 2) {
                // simple mapping: col 0 -> term, col 1 -> definition
                const term = String(row[0] || '').trim();
                const definition = String(row[1] || '').trim();
                
                if (term && definition) {
                    cards.push({
                        id: crypto.randomUUID(),
                        term,
                        definition,
                        masteryLevel: 0
                    });
                }
            }
        }

        const newSet: StudySet = {
            id: crypto.randomUUID(),
            title: file.name.replace(/\.[^/.]+$/, ""),
            description: `Imported from ${file.name}`,
            cards,
            createdAt: Date.now()
        };

        resolve(newSet);
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = (error) => reject(error);
    reader.readAsBinaryString(file);
  });
};
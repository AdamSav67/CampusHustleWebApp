import { httpsCallable } from 'firebase/functions';
import { functions } from './firebase';

export async function generateServiceDescription(input: {
  title: string;
  category: string;
  details?: string;
}): Promise<string> {
  const callable = httpsCallable(functions, 'generateServiceDescription');
  const response = await callable(input);
  const description = (response.data as { description?: string })?.description;

  if (!description) {
    throw new Error('Failed to generate description.');
  }

  return description;
}

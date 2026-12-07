import re
import string

NEGATION_WORDS = {"not", "no", "never", "without", "hardly", "barely", "scarcely", "cannot", "cant", "wont"}

def clean_text(text: str) -> str:
    """
    Module 1: Text Preprocessing
    - Lowercase normalisation
    - Whitespace cleaning
    - Careful punctuation handling preserving contractions and key negative markers
    - Preserves semantic words like 'not'
    """
    if not text or not isinstance(text, str):
        return ""
    
    # Lowercase
    cleaned = text.lower()
    
    # Replace newlines, tabs, and multiple spaces with a single space
    cleaned = re.sub(r'[\r\n\t]+', ' ', cleaned)
    cleaned = re.sub(r'\s+', ' ', cleaned)
    
    # Normalize punctuation, keeping words, numbers, and basic hyphenation
    # Replace special symbols that don't add semantic value
    cleaned = re.sub(r'[^a-z0-9\s\'-]', ' ', cleaned)
    
    # Strip leading and trailing whitespace
    return cleaned.strip()

def tokenize(text: str) -> list[str]:
    """Tokenize while maintaining key negations and semantic terms."""
    cleaned = clean_text(text)
    tokens = cleaned.split()
    return tokens

(() => {
    class SpacedReviewNavigation {
        constructor(cards) {
            this.entries = cards.map(card => ({card, revealed:false, reviewed:false, rating:null, typedAnswer:""}));
            this.index = this.entries.length ? 0 : -1;
        }
        get current() { return this.entries[this.index] || null; }
        canMove(direction) {
            return this.index >= 0 && this.index + direction >= 0 && this.index + direction < this.entries.length;
        }
        move(direction) {
            if (!this.canMove(direction)) return false;
            this.index += direction;
            return true;
        }
        complete(rating) {
            if (!this.current || this.current.reviewed) return false;
            this.current.reviewed = true;
            this.current.revealed = true;
            this.current.rating = rating;
            for (let offset = 1; offset <= this.entries.length; offset++) {
                const next = (this.index + offset) % this.entries.length;
                if (!this.entries[next].reviewed) {
                    this.index = next;
                    return true;
                }
            }
            this.index = -1;
            return true;
        }
    }
    globalThis.SpacedReviewNavigation = SpacedReviewNavigation;
})();

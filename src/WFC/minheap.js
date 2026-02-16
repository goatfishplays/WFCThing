// courtesy of chatgpt

export class MinHeap {
  constructor(data = [], comparator = (a, b) => a - b) {
    this.heap = [...data];          // copy input array
    let temp = Math.floor(Math.random() * this.heap.length); // for random start loc
    let temp2 = this.heap[temp];
    this.heap[temp] = this.heap[0];
    this.heap[0] = temp2;
    this.compare = comparator;      // custom comparator
    if (this.heap.length > 0) {
      this.buildHeap();
    }
  }

  // ---------- Index Helpers ----------
  parent(i) { return Math.floor((i - 1) / 2); }
  left(i)   { return 2 * i + 1; }
  right(i)  { return 2 * i + 2; }

  swap(i, j) {
    [this.heap[i], this.heap[j]] = [this.heap[j], this.heap[i]];
  }

  // ---------- Build Heap (O(n)) ----------
  buildHeap() {
    for (let i = this.parent(this.heap.length - 1); i >= 0; i--) {
      this.heapifyDown(i);
    }
  }

  // ---------- Insert ----------
  insert(value) {
    this.heap.push(value);
    this.heapifyUp(this.heap.length - 1);
  }

  heapifyUp(index) {
    while (
      index > 0 &&
      this.compare(this.heap[index], this.heap[this.parent(index)]) < 0
    ) {
      this.swap(index, this.parent(index));
      index = this.parent(index);
    }
  }

  // ---------- Extract Min ----------
  extract() {
    if (this.isEmpty()) return null;
    if (this.heap.length === 1) return this.heap.pop();

    const root = this.heap[0];
    this.heap[0] = this.heap.pop();
    this.heapifyDown(0);
    return root;
  }

  heapifyDown(index) {
    const length = this.heap.length;

    while (this.left(index) < length) {
      let smallest = this.left(index);
      const right = this.right(index);

      if (
        right < length &&
        this.compare(this.heap[right], this.heap[smallest]) < 0
      ) {
        smallest = right;
      }

      if (this.compare(this.heap[index], this.heap[smallest]) <= 0) break;

      this.swap(index, smallest);
      index = smallest;
    }
  }

  // ---------- Utilities ----------
  peek() {
    return this.isEmpty() ? null : this.heap[0];
  }

  size() {
    return this.heap.length;
  }

  isEmpty() {
    return this.heap.length === 0;
  }

  toArray() {
    return [...this.heap];
  }
}

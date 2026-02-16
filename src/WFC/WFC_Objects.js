import { MinHeap } from './minheap.js';

export class Node {
  constructor(stateId = -1, stateWeights = null) { // TODO: initialize remaining states based on precalculated thing
    this.stateWeights = stateWeights; // Key = stateId, value = weight
    this.stateId = stateId;
    // Contains types of connections
    this.connections = new Map(); // connectionType: targets[] 
    this.entropy = 0;
    if (stateWeights) {
      for (let [k, v] of this.stateWeights) {
        this.entropy += v;
      }
    }
  }

  getEntropy() {
    return this.entropy;
  }

  // Selects state based on entropy 
  collapse() {
    let tot = 0;
    let sel = Math.random(); // TODO: need change targets[] to target bc will be connected to node not potential states
    let removedIds = [];

    for (let v of this.stateWeights.values()) {
      tot += v;
    }
    // console.log(this.stateWeights);

    let acc = 0;
    for (let [k, v] of this.stateWeights) {
      acc += v;
      // console.log(acc / tot);
      removedIds.push(k);
      if (acc / tot > sel && this.stateId == -1) {
        removedIds.pop();
        this.stateId = k;
      }
    }
    // if (this.stateId == -1) {
    // console.log("sel", sel);
    // }
    this.stateWeights = new Map([[this.stateId, -1]]);

    return removedIds;
  }

  // Updates adjacent nodes
  propagate(heap, removedIds, origPatterns) {
    // console.log(this);
    for (let [connectionType, target] of this.connections) {
      // for (let target of targets) {
      if (target.stateId != -1) {
        continue;
      }

      let newRemoved = target.update(getInverseType(connectionType), removedIds, this, origPatterns);
      if (newRemoved == -1) {
        return -1;
      }
      if (newRemoved.length > 0) {
        if (target.propagate(heap, newRemoved, origPatterns) == -1) {
          console.log("Encountered error in propagate");
          return -1;
        }
      }
      heap.insert(target); // TODO: might be good to get some system to track if the target's entropy changed and only insert if that case to prevent loops of propagate adding same val multiple times 


      // }
    }
  }

  update(connectionType, removedIds, connector, origPatterns) {
    // track removed ids so can repropagate
    let curRemoved = [];

    for (let [k, v] of this.stateWeights) {

      // Remove whatever amount of weight comes from the removed
      // console.log(k);  
      // console.log(this.stateWeights);
      let targets = origPatterns.get(k).get(connectionType);

      let stateImpossible = true;
      for (let [connector_k, _] of connector.stateWeights) {
        if (targets.has(connector_k)) {
          stateImpossible = false;
          break;
        }
      }
      if (stateImpossible) {
        this.entropy -= v;
        this.stateWeights.delete(k);
        curRemoved.push(k);
        continue;
      }

      for (let r of removedIds) {
        if (!targets.has(r)) {
          continue;
        }

        this.stateWeights.set(k, this.stateWeights.get(k) - targets.get(r));
      }

      if (this.stateWeights.get(k) == 0) {
        this.entropy -= v;
        this.stateWeights.delete(k);
        curRemoved.push(k);
      }
    }

    if (this.stateWeights.size == 0) {
      console.log("Encountered contradiction in update");
      return -1;
    }
    if (this.stateWeights.size == 1) {
      // console.log("Update collapsed"); 
      this.stateId = this.stateWeights.keys().next().value;
    }

    return curRemoved;
  }

}

function getInverseType(connectionType) {
  switch (connectionType) {
    case 'l':
      return 'r';
    case 'r':
      return 'l';
    case 'u':
      return 'd';
    case 'd':
      return 'u';
  }
  console.log("Failed to find inverse type for connection type:", connectionType);
}

export class GraphStepper {
  constructor(nodes, patterns) {

    this.heap = new MinHeap(nodes, (a, b) => a.getEntropy() - b.getEntropy());

    this.patterns = patterns;
  }

  step() {
    while (this.heap.size() > 0) {
      let curNode = this.heap.extract();
      if (curNode.stateId != -1) {
        continue;
      }

      let removedIds = curNode.collapse();
      if (curNode.propagate(this.heap, removedIds, this.patterns) == -1) {
        console.log("Encountered contradiction restarting");
        return -1;
      }

      // this.heap.buildHeap();  
      return this.heap.size();
    }
    return 0;
  }
}
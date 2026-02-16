import { Node } from './WFC_Objects.js';


export function generateGraphFrom2DMap(map) {
    let graph = [];
    let height = map.length;
    let width = map[0].length;

    for (let i = 0; i < height; i++) { 
        for (let j = 0; j < width; j++) {
            graph.push(new Node(map[i][j]));  
        }
    }
 
    // console.log(graph);
    for (let i = 0; i < height; i++) {
        for (let j = 0; j < width; j++) {
            let curNode = graph[i*width + j];
            // console.log(curNode);
            if (i > 0) {
                curNode.connections.set('u', graph[(i-1)*width + j]);
            }
            if (i < height - 1) {
                curNode.connections.set('d', graph[(i+1)*width + j]);
            }

            if (j > 0) {
                curNode.connections.set('l', graph[i*width + j - 1]);
            }
            if (j < width - 1) {
                curNode.connections.set('r', graph[i*width + j + 1]); 
            }
        }  
    }

    return graph;  
}

export function generateGraphFrom2dDims(width, height, patterns) {
    let graph = [];
    
    // get patterns/weights
    let stateWeights = new Map();
    for (let [start, connectionTypes] of patterns) {
        let weight = 0;
        for (let [connectionType, targets] of connectionTypes) {
            for (let [target, count] of targets) {
                weight += count;
            }
        }
        stateWeights.set(start, weight);
    }
    // console.log(stateWeights);

    // init
    for (let i = 0; i < height; i++) { 
        for (let j = 0; j < width; j++) {
            graph.push(new Node(-1, new Map(stateWeights)));
        }
    }

    // linking or smthn
    for (let i = 0; i < height; i++) {
        for (let j = 0; j < width; j++) {
            let curNode = graph[i*width + j];
            // console.log(curNode);
            if (i > 0) {
                curNode.connections.set('u', graph[(i-1)*width + j]);
            }
            if (i < height - 1) {
                curNode.connections.set('d', graph[(i+1)*width + j]);
            }

            if (j > 0) {
                curNode.connections.set('l', graph[i*width + j - 1]);
            }
            if (j < width - 1) {
                curNode.connections.set('r', graph[i*width + j + 1]); 
            }
        }  
    }

    return graph; 
}

// ASSUMES GRAPH IS SORTED ALREADY B/C I AM TOO LAZY TO DO ACTUAL BFS TYPE STUFF
export function generate2DMapFromGraph(graph, width, height) {
    let map = []

    for (let i = 0; i < height; i++) {
        map.push([]);
        for (let j = 0; j < width; j++) {
            map[i].push(graph[i*width + j].stateId);
        } 
    }

    return map;
}

export function extractPatterns(graph) {
    let origPatterns = new Map();  // Start: ConTypes{conType: targets{target: count}}

    for (let node of graph) {
        if (!origPatterns.has(node.stateId)) { 
            origPatterns.set(node.stateId, new Map());
        } 
        let connectionTypes = origPatterns.get(node.stateId);
        for (let [connectionType, target] of node.connections) {
            if (!connectionTypes.has(connectionType)) {
            connectionTypes.set(connectionType, new Map());
            }
            let connection = connectionTypes.get(connectionType);
            if (!connection.has(target.stateId)) {
            connection.set(target.stateId, 1); 
            }
            else {
            connection.set(target.stateId, connection.get(target.stateId) + 1);
            }
        }
    }

    return origPatterns; 
}

// function getPatternWeights(patterns) {

// }


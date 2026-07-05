import osmnx as ox
import networkx as nx

def optimize_evacuation_route(start_lat, start_lng, end_lat, end_lng, blocked_zones_coords):
    # 1. Map load karo
    G = ox.graph_from_point((18.6298, 73.7997), dist=2000, network_type='drive')
    
    # 2. Nodes map karo
    start_node = ox.nearest_nodes(G, start_lng, start_lat)
    end_node = ox.nearest_nodes(G, end_lng, end_lat)
    
    # 3. Blocked zones remove karo
    for lat, lng in blocked_zones_coords:
        blocked_node = ox.nearest_nodes(G, lng, lat)
        if blocked_node in G:
            G.remove_node(blocked_node)
            
    # 4. Path calculate karo
    try:
        path = nx.astar_path(G, source=start_node, target=end_node, weight='length')
        # Frontend ke liye Lat/Lng list
        route_coords = [{"lat": G.nodes[node]['y'], "lng": G.nodes[node]['x']} for node in path]
        return {"status": "success", "path": route_coords}
    except Exception as e:
        return {"status": "error", "message": str(e)}
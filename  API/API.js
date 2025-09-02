// JavaScript Example: Reading Entities
// Filterable fields: name, type, capacity, serial_number, status, wipe_method, wipe_started, wipe_completed, progress, certificate_id, wiped_by_email, wiped_by_name
async function fetchDeviceEntities() {
    const response = await fetch(`https://app.base44.com/api/apps/68b5ded53dfcdb62cea4156e/entities/Device`, {
        headers: {
            'api_key': '0cdff85f2c744e34985fc5324fbfeda5', // or use await User.me() to get the API key
            'Content-Type': 'application/json'
        }
    });
    const data = await response.json();
    console.log(data);
}

// JavaScript Example: Updating an Entity
// Filterable fields: name, type, capacity, serial_number, status, wipe_method, wipe_started, wipe_completed, progress, certificate_id, wiped_by_email, wiped_by_name
async function updateDeviceEntity(entityId, updateData) {
    const response = await fetch(`https://app.base44.com/api/apps/68b5ded53dfcdb62cea4156e/entities/Device/${entityId}`, {
        method: 'PUT',
        headers: {
            'api_key': '0cdff85f2c744e34985fc5324fbfeda5', // or use await User.me() to get the API key
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(updateData)
    });
    const data = await response.json();
    console.log(data);
}                                                                                                                                   
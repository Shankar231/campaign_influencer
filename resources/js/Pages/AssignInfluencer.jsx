import React,{useState} from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import CustomDialog from '@/Components/CustomDialog';
import { FormControl, InputLabel, MenuItem, Select, ListItemText, Checkbox, Button, Dialog, DialogTitle, DialogContent, Table, TableHead, TableRow, TableCell, TableBody, Snackbar, Alert } from "@mui/material";
import { router } from '@inertiajs/react';
import CustomDataGrid from '@/Components/CustomDataGrid';

function AssignCampaign({campaign,influencer_dropdown,msg}){
    
    const rows = (campaign || []).map((item, index) => ({
        ...item,
        id: index + 1,
    }));
    const [open, setOpen] = useState(false); 
    const [formData, setFormData] = useState({
        influencers: [], 
    });

    const [snackbar, setSnackbar] = useState({
        open: false,
        message: "",
        severity: "success",
    });
    
    const showSnackbar = (message, severity = "success") => {
        setSnackbar({ open: true, message, severity });
    };

    const handleSnackbarClose = () => {
        setSnackbar((prev) => ({ ...prev, open: false }));
    };

    const [viewDialogOpen, setViewDialogOpen] = useState(false);
    const [selectedInfluencers, setSelectedInfluencers] = useState([]);

    const handleOpen = () => {
        setOpen(true);
    }

    const handleClose = () => {
        setFormData({ influencers:[] });
        setOpen(false);
    };

    const handleChange = (event) => {
        const { name, value } = event.target;
        setFormData({
            ...formData,
            [name]: typeof value === "string" ? value.split(",") : value, // ensures array
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!formData.influencers) {
        alert("All fields are required!");
        return;
        }
        
        const submitData = new FormData();
        submitData.append('type',1);
        if(formData.id){
            submitData.append('id',formData.id);
        }
        submitData.append('influencers',formData.influencers);
        router.post(route('assign_influencers'),submitData,{
                onSuccess: () => {
                    handleClose();
                    showSnackbar(msg);
                },
                onError: (errors) => {
                    showSnackbar(errors.msg);
                },
                preserveScroll: true,
            }
        );
    };
    
    const handleEdit = (row) => {
        setFormData({
            id: row.id,
            influencers: row.influencer_ids || [],
        });
        setOpen(true);
    };

    const handleViewInfluencers = (row) => {
        setSelectedInfluencers(row.influencer_names || []);
        setViewDialogOpen(true);
    };

    const handleViewClose = () => setViewDialogOpen(false);

    const columns = [
        { field: "id", headerName: "ID", width: 100 },
        { field: "name", headerName: "Campaign", flex: 1 },
        { field: "total_influencers", headerName: "Total Influencers", flex:1,
            renderCell: (params) => (
                <Button
                    variant="text"
                    color="primary"
                    onClick={() => handleViewInfluencers(params.row)}
                >
                    {params.row.total_influencers || 0}
                </Button>
            ),
        },
        { field: "total_followers", headerName: "Total Followers", flex:1},
        { field: "action", headerName: "Action", width:200,
            renderCell: (params) => (
                <div className="flex gap-2">
                    <Button onClick={() => handleEdit(params.row)} color='info' size='small' sx={{textTransform:'capitalize'}}>Assign Influencer</Button>
                </div>
            ),  
        },
    ];

    return (
        <>
            <AuthenticatedLayout
                header={
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Assign Influencer
                    </h2>
                }
            >
                <Head title="Assign Influencer" />
                <div className='bg-white p-5 shadow-2xl rounded-2xl max-w-7xl mx-auto'>
                    <CustomDataGrid rows={rows} columns={columns}/>
                </div>
                <CustomDialog
                open={open}
                onClose={handleClose}
                title="Add Influencer"
                onSubmit={handleSubmit}
                submitLabel="Save"
                >
                    <div className="grid grid-cols-2 gap-3">
                        <FormControl fullWidth size="small" required>
                            <InputLabel>Influencer</InputLabel>
                            <Select
                                multiple
                                name="influencers"
                                value={formData.influencers || []}  
                                onChange={handleChange}
                                label="Influencer"
                                renderValue={(selected) =>
                                    influencer_dropdown
                                    .filter((item) => selected.includes(item.value))
                                    .map((item) => item.label)
                                    .join(", ")
                                }
                                >
                                {influencer_dropdown.map((item) => (
                                    <MenuItem key={item.value} value={item.value}>
                                    <Checkbox checked={(formData.influencers || []).includes(item.value)} />
                                    <ListItemText primary={item.label} />
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </div>
                </CustomDialog>
                
                <Dialog open={viewDialogOpen} onClose={handleViewClose} fullWidth maxWidth="md">
                    <DialogTitle>Influencers List</DialogTitle>
                    <DialogContent dividers>
                        {Array.isArray(selectedInfluencers) && selectedInfluencers.length > 0 ? (
                            <Table>
                                <TableHead>
                                    <TableRow>
                                        <TableCell sx={{padding:'10px',fontWeight:'bold'}}>Sr No.</TableCell>
                                        <TableCell sx={{padding:'10px',fontWeight:'bold'}}>Name</TableCell>
                                        <TableCell sx={{padding:'10px',fontWeight:'bold'}}>Category</TableCell>
                                        <TableCell sx={{padding:'10px',fontWeight:'bold'}}>Platform</TableCell>
                                        <TableCell sx={{padding:'10px',fontWeight:'bold'}}>Followers</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                {selectedInfluencers.map((item, index) => (
                                    <TableRow key={index}>
                                        <TableCell sx={{padding:'10px'}}>{index + 1}</TableCell>
                                        <TableCell sx={{padding:'10px'}}>{item.name}</TableCell>
                                        <TableCell sx={{padding:'10px'}}>{item.category_name || "—"}</TableCell>
                                        <TableCell sx={{padding:'10px'}}>{item.platform_name || "—"}</TableCell>
                                        <TableCell sx={{padding:'10px'}}>{item.followers || 0}</TableCell>
                                    </TableRow>
                                ))}
                                </TableBody>
                            </Table>
                        ) : (
                            <p>No influencers assigned.</p>
                        )}
                    </DialogContent>
                </Dialog>

                <Snackbar
                    open={snackbar.open}
                    autoHideDuration={3000}
                    onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
                    anchorOrigin={{ vertical: "top", horizontal: "right" }}
                    >
                    <Alert
                        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
                        severity={snackbar.severity}
                        sx={{ width: "100%" }}
                    >
                        {snackbar.message}
                    </Alert>
                </Snackbar>
            </AuthenticatedLayout>
        </>
    )
}

export default AssignCampaign
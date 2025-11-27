import React,{useState} from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import CustomDialog from '@/Components/CustomDialog';
import { TextField, IconButton, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Button, Snackbar, Alert } from "@mui/material";
import { router } from '@inertiajs/react';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from "@mui/icons-material/Delete";
import CustomDataGrid from '@/Components/CustomDataGrid';

function CampaignList({campaigns,msg}) {
    const rows = (campaigns || []).map((item, index) => ({
        ...item,
        id: index + 1,
    }));

    const [open, setOpen] = useState(false); 
    const [isEdit, setIsEdit] = useState(false); 
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [selectedId, setSelectedId] = useState(null);
    const [errors, setErrors] = useState({});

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
    const [formData, setFormData] = useState({
        name: "",
        budget: "",
        start_date: "",
        end_date: "",
    });

    const handleOpen = () => {
        setOpen(true);
        setIsEdit(false);
    }

    const handleClose = () => {
        setFormData({ name: "", budget:"", start_date: "", end_date:"" });
        setOpen(false);
        setErrors({});
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const validateForm = () => {
        const newErrors = {};

        if (!formData.name.trim()) newErrors.name = "Name is required";
        if (!formData.budget) newErrors.budget = "Budget is required";
        else if (isNaN(formData.budget) || formData.budget <= 0)
            newErrors.budget = "Budget must be a positive number";

        if (!formData.start_date) newErrors.start_date = "Start date is required";
        if (!formData.end_date) newErrors.end_date = "End date is required";

        if (formData.start_date && formData.end_date && formData.start_date > formData.end_date)
            newErrors.end_date = "End date must be after start date";

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };


    const handleSubmit = (e) => {
        e.preventDefault();

        if (!validateForm()) return;
        
        const submitData = new FormData();
        submitData.append('type',1);
        if(formData.id){
            submitData.append('id',formData.id);
        }
        submitData.append('name',formData.name);
        submitData.append('budget',formData.budget);
        submitData.append('start_date',formData.start_date);
        submitData.append('end_date',formData.end_date);

        router.post(route('campaigns'),submitData,{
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
            name: row.name,
            budget: row.budget,
            start_date: row.start_date,
            end_date: row.end_date,
        });
        setOpen(true);
        setIsEdit(true);
    };

    const handleDeleteClick = (id) => {
        setSelectedId(id);
        setDeleteOpen(true);
    };

    const confirmDelete = () => {
        const formData = new FormData();
        formData.append('type', 2); 
        formData.append('id', selectedId);

        router.post(route('campaigns'), formData, {
            onSuccess: () => {
                setDeleteOpen(false);
                setSelectedId(null);
            },
            onError: (err) => {
                console.error("Delete failed:", err);
                setDeleteOpen(false);
            },
            preserveScroll: true,
        });
    };


    const handleDeleteCancel = () => {
        setSelectedId(null);
        setDeleteOpen(false);
    };

    const columns = [
        { field: "id", headerName: "ID", width: 100 },
        { field: "name", headerName: "Name", flex: 1 },
        { field: "budget", headerName: "Budget", flex:1},
        { field: "start_date", headerName: "Start Date", flex: 1 },
        { field: "end_date", headerName: "End Date", flex: 1 },
        { field: "action", headerName: "Action", width:220,
            renderCell: (params) => (
                <div className="flex gap-2">
                    <IconButton onClick={() => handleEdit(params.row)} color='info' size='small'><EditIcon fontSize="small" /></IconButton>
                    <IconButton onClick={() =>  handleDeleteClick(params.row.id)} color='error'  size='small'><DeleteIcon fontSize="small" /></IconButton>
                </div>
            ),  
        },
    ];

  return (
    <>
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800">
                    Campaign
                </h2>
            }
        >
            <Head title="Campaign" />
            <div className='bg-white p-5 shadow-2xl rounded-2xl max-w-7xl mx-auto'>
                <div className='mb-2 flex justify-end'>
                    <button className='bg-[#2B7EFE] px-2 py-1 rounded-lg text-sm text-white' onClick={handleOpen}>Add New Campaign</button>
                </div>
                <CustomDataGrid
                    rows={rows}
                    columns={columns}
                />
            </div>
            <CustomDialog
            open={open}
            onClose={handleClose}
            title={isEdit ? "Edit Campaign" : "Add Campaign"}
            onSubmit={handleSubmit}
            submitLabel={isEdit?"Update":"Save"}
            >
                <div className="grid grid-cols-2 gap-3">
                    <TextField label="Name" name='name' value={formData.name} onChange={handleChange} fullWidth size='small' required error={!!errors.name} helperText={errors.name}/>
                    <TextField label="Budget" name='budget' type='number' value={formData.budget} onChange={handleChange} fullWidth size='small' required error={!!errors.budget} helperText={errors.budget}/>
                    <TextField label="Start Date" name='start_date' type='date' value={formData.start_date} onChange={handleChange} fullWidth size='small' required InputLabelProps={{shrink:true}} inputProps={{max: formData.end_date || "",}} error={!!errors.start_date} helperText={errors.start_date}/>
                    <TextField label="End Date" name='end_date' type='date' value={formData.end_date} onChange={handleChange} fullWidth size='small' required InputLabelProps={{shrink:true}} inputProps={{min: formData.start_date || "",}} error={!!errors.end_date} helperText={errors.end_date}/>
                </div>
            </CustomDialog>

            <Dialog open={deleteOpen} onClose={handleDeleteCancel}>
                <DialogTitle>Confirm Delete</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Are you sure you want to delete this campaign? This action cannot be undone.
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleDeleteCancel} color="inherit">Cancel</Button>
                    <Button onClick={confirmDelete} color="error" variant="contained">Delete</Button>
                </DialogActions>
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

export default CampaignList
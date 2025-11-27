import React,{useState,useMemo} from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import CustomDialog from '@/Components/CustomDialog';
import { TextField, IconButton, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Button, FormControl, InputLabel, Select, MenuItem, FormHelperText,Snackbar, Alert  } from "@mui/material";
import { router } from '@inertiajs/react';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from "@mui/icons-material/Delete";
import CustomDataGrid from '@/Components/CustomDataGrid';

function InfluencerList({influencer,category_dropdown,platform_dropdown,msg}) {
    
    const [open, setOpen] = useState(false); 
    const [isEdit, setIsEdit] = useState(false); 
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [selectedId, setSelectedId] = useState(null);
    const [selectedPlatformFilter, setSelectedPlatformFilter] = useState("");
    const [selectedCategoryFilter, setSelectedCategoryFilter] = useState("");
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
        category: "",
        followers: "",
        platform: "",
    });

    const handleOpen = () => {
        setOpen(true);
        setIsEdit(false);
    }
    const handleClose = () => {
        setFormData({ name: "", category:"", followers: "", platform:"" });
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
        if (!formData.category) newErrors.category = "Category is required";
        if (!formData.followers) newErrors.followers = "Followers is required";
        if (!formData.platform) newErrors.platform = "Platform is required";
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
        submitData.append('category',formData.category);
        submitData.append('followers',formData.followers);
        submitData.append('platform',formData.platform);

        router.post(route('influencers'),submitData,{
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
            category: row.category.id,
            followers: row.followers,
            platform: row.platform.id,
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

        router.post(route('influencers'), formData, {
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

    const rows = (influencer || []).map((item, index) => ({
        ...item,
        id: item.id || index + 1,
    }));

    const filteredRows = useMemo(() => {
        if (!selectedPlatformFilter && !selectedCategoryFilter) return rows;

        return rows.filter((row) => {
            const platformId = row.platform?.id || row.platform;
            const categoryId = row.category?.id || row.category;

            const matchesPlatform =
            !selectedPlatformFilter || String(platformId) === String(selectedPlatformFilter);
            const matchesCategory = !selectedCategoryFilter || String(categoryId) === String(selectedCategoryFilter);
            return matchesPlatform && matchesCategory;
        });
    }, [rows, selectedPlatformFilter, selectedCategoryFilter]);



    const columns = [
        { field: "id", headerName: "ID", width: 100 },
        { field: "name", headerName: "Name", flex: 1 },
        { field: "category", headerName: "Category", flex: 1,
            valueGetter: (params) => params?.category_name || "N/A"
        },
        { field: "followers", headerName: "Followers", flex: 1 },
        { field: "platform", headerName: "Platform", flex: 1,
            valueGetter: (params) => params?.platform_name || "N/A"
        },
        { field: "action", headerName: "Action", width:140,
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
                    Influencer
                </h2>
            }
        >
            <Head title="Influencer"/>
            <div className='bg-white p-5 shadow-2xl rounded-2xl mx-auto max-w-7xl'>
                <div className='mb-2 flex justify-between'>
                    <div className="flex w-[80%] gap-4">
                        <div className='w-[20%]'>
                            <FormControl fullWidth size="small">
                                <InputLabel>Platform</InputLabel>
                                <Select
                                value={selectedPlatformFilter}
                                onChange={(e) => setSelectedPlatformFilter(e.target.value)}
                                label="Platform"
                                >
                                    <MenuItem value="">Select Platform</MenuItem>
                                    {platform_dropdown.map((item) => (
                                        <MenuItem key={item.value} value={item.value}>
                                            {item.label}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </div>
                        <div className='w-[20%]'>
                            <FormControl fullWidth size="small">
                                <InputLabel>Category</InputLabel>
                                <Select
                                    value={selectedCategoryFilter}
                                    onChange={(e) => setSelectedCategoryFilter(e.target.value)}
                                    label="Category"
                                >
                                    <MenuItem value="">All Categories</MenuItem>
                                    {category_dropdown.map((item) => (
                                    <MenuItem key={item.value} value={item.value}>
                                        {item.label}
                                    </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </div>
                    </div>
                    <div className='col-span-1'>
                        <button className='bg-[#2B7EFE] px-2 py-2 rounded-lg text-sm text-white' onClick={handleOpen}>Add New Influencer</button>
                    </div>
                </div>
                <CustomDataGrid rows={filteredRows} columns={columns} />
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
                    <FormControl fullWidth size="small" required error={!!errors.category}>
                        <InputLabel>Category</InputLabel>
                        <Select
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        label="Category"
                        >
                            <MenuItem value="">Select Category</MenuItem>
                            {category_dropdown.map((item) => (
                                <MenuItem key={item.value} value={item.value}>
                                    {item.label}
                                </MenuItem>
                            ))}
                        </Select>
                        {errors.category && (
                            <FormHelperText>{errors.category}</FormHelperText>
                        )}
                    </FormControl>
                    <TextField label="Followers" name='followers' value={formData.followers} onChange={handleChange} fullWidth size='small' required error={!!errors.followers} helperText={errors.followers}/>
                    <FormControl fullWidth size="small" required error={!!errors.platform}>
                        <InputLabel>Platform</InputLabel>
                        <Select
                        name="platform"
                        value={formData.platform}
                        onChange={handleChange}
                        label="Platform"
                        >
                            <MenuItem value="">Select Platform</MenuItem>
                            {platform_dropdown.map((item) => (
                                <MenuItem key={item.value} value={item.value}>
                                    {item.label}
                                </MenuItem>
                            ))}
                        </Select>
                        {errors.platform && (
                            <FormHelperText>{errors.platform}</FormHelperText>
                        )}
                    </FormControl>
                </div>
            </CustomDialog>

            <Dialog open={deleteOpen} onClose={handleDeleteCancel}>
                <DialogTitle>Confirm Delete</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Are you sure you want to delete this influencer? This action cannot be undone.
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

export default InfluencerList
import { DataGrid, GridToolbar } from "@mui/x-data-grid";
import React from "react";

const CustomDataGrid = ({ rows, columns }) => {
  return (
    <div style={{ width: '100%' }}>
      <DataGrid
        sx={{
          border: '0px !important',
          '& .MuiDataGrid-columnHeaderTitle':{
            fontWeight:'bold'
          }
        }}
        rows={rows}
        columns={columns}
        slots={{ toolbar: GridToolbar }}
        columnHeaderHeight={34}
        rowHeight={34}
        slotProps={{
          toolbar: {
            showQuickFilter: true,
            csvOptions: { disableToolbarButton: true },
            printOptions: { disableToolbarButton: true },
          }
        }}
        disableRowSelectionOnClick
        disableDensitySelector
        disableColumnFilter
        disableColumnResize
        disableColumnMenu
      />
    </div>
  );
};

export default CustomDataGrid;